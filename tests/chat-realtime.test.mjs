import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { test } from "node:test";
import { runInNewContext } from "node:vm";
import { QueryClient } from "@tanstack/react-query";
import ts from "typescript";

const require = createRequire(import.meta.url);

function loadModule(file, mocks) {
  const source = readFileSync(new URL(file, import.meta.url), "utf8");
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const loadedModule = { exports: {} };
  runInNewContext(outputText, {
    module: loadedModule, exports: loadedModule.exports, AbortController, URL,
    require: (name) => Object.hasOwn(mocks, name) ? mocks[name] : require(name),
  });
  return loadedModule.exports;
}

function deferred() {
  let resolve;
  const promise = new Promise((done) => { resolve = done; });
  return { promise, resolve };
}

const message = (id) => ({
  id, groupId: 1, content: `Tin ${id}`,
  sender: { id: 2, fullName: "Thành viên" }, createdAt: "2026-12-16T08:00:00Z",
});
const page = (...ids) => ({ items: ids.map(message), page: 0, size: 20, totalItems: ids.length, totalPages: 1 });
const cache = (...ids) => ({ pages: [page(...ids)], pageParams: [0] });
const settle = async () => {
  for (let i = 0; i < 5; i++) await new Promise((resolve) => setImmediate(resolve));
};

function setup() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity } } });
  const sync = deferred();
  const state = [];
  const effects = [];
  const requests = [];
  const context = { token: "token-hien-tai", redirects: 0, groupGone: 0 };
  const api = { getMessages: (...args) => { requests.push(args); return sync.promise; } };
  const helpers = loadModule("../src/features/chat/hooks.ts", { "./api": api });
  class Client {
    connected = false;
    active = false;
    deactivateCount = 0;
    unsubscribeCount = 0;
    constructor(options) { this.options = options; context.client = this; }
    activate() { this.active = true; }
    deactivate() { this.deactivateCount++; this.active = false; this.connected = false; return Promise.resolve(); }
    subscribe(destination, receive) {
      this.destination = destination;
      this.receive = receive;
      return { unsubscribe: () => {
        if (!this.connected) throw new TypeError("There is no underlying STOMP connection");
        this.unsubscribeCount++;
      } };
    }
  }
  const shared = loadModule("../src/lib/stomp-client.ts", {
    "@stomp/stompjs": { Client },
    "@/lib/api-client": { redirectToLogin: () => { context.redirects++; } },
    "@/lib/env": { getApiUrl: () => "https://teamsync.example" },
    "@/lib/session": { getAccessToken: () => context.token, getSessionVersion: () => 1 },
  });
  const transport = new shared.SessionStompClient(1);
  const hook = loadModule("../src/features/chat/realtime.ts", {
    react: {
      useMemo: (create) => create(), useCallback: (callback) => callback,
      useState: (value) => { const index = state.length; state.push(value); return [value, (next) => { state[index] = next; }]; },
      useRef: (value) => ({ current: value }),
      useEffect: (effect) => effects.push(effect),
    },
    "@/lib/realtime": { useStompClient: () => transport },
    "@tanstack/react-query": { useQueryClient: () => queryClient },
    "@/lib/api-client": { ApiError: class extends Error {}, redirectToLogin: () => { context.redirects++; } },
    "@/lib/env": { getApiUrl: () => "https://teamsync.example" },
    "@/lib/session": { getAccessToken: () => context.token },
    "@/features/chat/api": api,
    "@/features/chat/hooks": helpers,
  });
  hook.useChatRealtime("1", { onGroupGone: () => { context.groupGone++; } });
  const cleanups = effects.map((effect) => effect());
  return {
    ...context, queryClient, sync, state, requests, context,
    key: helpers.chatMessagesKey("1"),
    connect() { context.client.connected = true; context.client.options.onConnect(); },
    close() { context.client.connected = false; context.client.options.onWebSocketClose(); },
    receive(id) { context.client.receive({ body: JSON.stringify(message(id)) }); },
    cleanup() { for (const cleanup of cleanups) cleanup?.(); queryClient.clear(); },
  };
}

test("rời màn hình khi mất kết nối vẫn dừng client, không gọi unsubscribe trên socket chết", () => {
  const app = setup();
  app.connect();
  app.close();
  assert.doesNotThrow(() => app.cleanup());
  assert.equal(app.client.deactivateCount, 1);
  assert.equal(app.client.active, false);
  assert.equal(app.client.unsubscribeCount, 0);
});

test("lần kết nối đầu luôn đồng bộ trang 0, giữ và bỏ trùng tin tới khi chưa có cache", async () => {
  const app = setup();
  app.connect();
  assert.equal(app.requests.length, 1);
  assert.equal(app.requests[0][1], 0);
  app.receive(3);
  app.receive(2);
  app.sync.resolve(page(2, 1));
  await settle();
  const ids = app.queryClient.getQueryData(app.key).pages[0].items.map((item) => item.id);
  assert.deepEqual([...ids], [3, 2, 1]);
  app.cleanup();
});

test("tin STOMP không bị GET trang cũ đang chạy ghi đè", async () => {
  const app = setup();
  app.queryClient.setQueryData(app.key, cache(2, 1));
  app.connect();
  app.sync.resolve(page(2, 1));
  await settle();
  const history = deferred();
  const request = app.queryClient.fetchQuery({
    queryKey: app.key,
    queryFn: ({ signal }) => { assert.equal(signal.aborted, false); return history.promise; },
  }).catch(() => undefined);
  app.receive(3);
  await settle();
  history.resolve(cache(2, 1));
  await request;
  assert.deepEqual([...app.queryClient.getQueryData(app.key).pages[0].items.map((item) => item.id)], [3, 2, 1]);
  app.cleanup();
});

test("NOT_FOUND dừng reconnect và cho phép gỡ màn hình sạch sau khi socket đóng", () => {
  const app = setup();
  app.connect();
  app.client.options.onStompError({ headers: { message: "NOT_FOUND" }, body: "Không tìm thấy nhóm" });
  app.close();
  assert.equal(app.context.groupGone, 1);
  assert.equal(app.client.active, false);
  assert.doesNotThrow(() => app.cleanup());
});

test("token mất lúc reconnect thì dừng client và chuyển về đăng nhập", () => {
  const app = setup();
  app.context.token = null;
  app.client.options.beforeConnect();
  assert.equal(app.context.redirects, 1);
  assert.equal(app.client.active, false);
  app.cleanup();
});

test("reconnect lấy token hiện tại và không dùng token cũ", () => {
  const app = setup();
  app.context.token = "token-moi";
  app.client.options.beforeConnect();
  assert.equal(app.client.connectHeaders.Authorization, "Bearer token-moi");
  app.cleanup();
});

test("UNAUTHORIZED dừng reconnect và chuyển về đăng nhập", () => {
  const app = setup();
  app.connect();
  app.client.options.onStompError({ headers: { message: "UNAUTHORIZED" }, body: "Phiên hết hạn" });
  app.close();
  assert.equal(app.context.redirects, 1);
  assert.equal(app.client.active, false);
  app.cleanup();
});

test("GET đồng bộ trả về sau khi rời màn hình không được ghi lại cache", async () => {
  const app = setup();
  app.connect();
  app.cleanup();
  app.sync.resolve(page(2, 1));
  await settle();
  assert.equal(app.queryClient.getQueryData(app.key), undefined);
});

test("lỗi giao thức giữ thông điệp tiếng Việt khi socket đóng", () => {
  for (const code of ["INTERNAL_ERROR", "BAD_REQUEST"]) {
    const app = setup();
    app.connect();
    app.client.options.onStompError({ headers: { message: code }, body: "Thông báo từ máy chủ" });
    app.close();
    assert.equal(app.state[0], "reconnecting");
    assert.equal(app.state[1], "Thông báo từ máy chủ");
    app.cleanup();
  }
});
