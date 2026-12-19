import assert from "node:assert/strict";
import { test } from "node:test";
import { loadSource } from "./support/load-ts.mjs";

function setup() {
  const state = { version: 1, token: "test-token", redirects: 0, clients: [] };
  class Client {
    connected = false;
    active = false;
    subscriptions = new Map();
    subscribeCalls = [];
    constructor(options) { this.options = options; state.clients.push(this); }
    activate() { this.active = true; }
    deactivate() { this.active = false; this.connected = false; return Promise.resolve(); }
    subscribe(destination, receive, headers) {
      this.subscribeCalls.push(destination);
      this.subscriptions.set(destination, { receive, headers });
      return { unsubscribe: () => {
        if (!this.connected) throw new Error("Socket đã đóng");
        this.subscriptions.delete(destination);
      } };
    }
    connect() { this.connected = true; this.options.onConnect(); }
  }
  const { SessionStompClient } = loadSource("src/lib/stomp-client.ts", {
    "@stomp/stompjs": { Client },
    "@/lib/api-client": { redirectToLogin: () => { state.redirects++; } },
    "@/lib/env": { getApiUrl: () => "https://teamsync.example" },
    "@/lib/session": { getSessionVersion: () => state.version, getAccessToken: () => state.token },
  });
  return { state, client: new SessionStompClient(1) };
}
const listener = (overrides = {}) => ({ onMessage() {}, onConnect() {}, onStatus() {}, onNotFound() {}, ...overrides });

test("chat, thread, notification dùng cùng socket; cùng destination không SUBSCRIBE trùng", () => {
  const { client, state } = setup();
  const stops = [client.subscribe("/topic/groups/1/messages", listener()), client.subscribe("/topic/groups/1/thread-messages", listener()),
    client.subscribe("/user/queue/notifications", listener()), client.subscribe("/user/queue/notifications", listener())];
  assert.equal(state.clients.length, 1);
  const wire = state.clients[0]; wire.connect();
  assert.equal(wire.subscriptions.size, 3);
  stops[0](); stops[1](); stops[2]();
  assert.equal(wire.active, true);
  assert.equal(wire.subscriptions.size, 1);
  stops[3](); assert.equal(wire.active, false);
});

test("NOT_FOUND dùng receipt chỉ loại kênh nhóm lỗi, vẫn nối lại kênh cá nhân", () => {
  const { client, state } = setup();
  let denied = 0, connected = 0;
  client.subscribe("/topic/groups/1/messages", listener({ onNotFound: () => { denied++; } }));
  client.subscribe("/user/queue/notifications", listener({ onConnect: () => { connected++; } }));
  const wire = state.clients[0]; wire.connect();
  const receipt = wire.subscriptions.get("/topic/groups/1/messages").headers.receipt;
  wire.options.onStompError({ headers: { message: "NOT_FOUND", "receipt-id": receipt }, body: "Không tìm thấy nhóm" });
  wire.connected = false; wire.options.onWebSocketClose(); wire.subscriptions.clear(); wire.connect();
  assert.equal(denied, 1); assert.equal(connected, 2);
  assert.equal(wire.subscriptions.size, 1);
  assert.ok(wire.subscriptions.has("/user/queue/notifications"));
  client.dispose();
});

for (const channel of ["messages", "thread-messages"]) {
  test(`${channel}: vào lại nhóm sau NOT_FOUND được đăng ký mới, cleanup cũ không xóa kênh mới`, () => {
    const { client, state } = setup();
    const destination = `/topic/groups/1/${channel}`;
    let denied = 0, received = 0;
    const owner = () => listener({ onNotFound: () => { denied++; } });
    const stopA = client.subscribe(destination, owner());
    const stopB = client.subscribe(destination, owner());
    client.subscribe("/user/queue/notifications", listener());
    const wire = state.clients[0]; wire.connect();
    const oldSubscription = wire.subscriptions.get(destination);
    wire.options.onStompError({ headers: { message: "NOT_FOUND", "receipt-id": oldSubscription.headers.receipt }, body: "Không tìm thấy nhóm" });
    wire.connected = false; wire.options.onWebSocketClose(); wire.subscriptions.clear(); wire.connect();
    assert.equal(denied, 2);
    assert.equal(wire.subscriptions.has(destination), false, "không tự đăng ký lại kênh bị từ chối");
    assert.ok(wire.subscriptions.has("/user/queue/notifications"));
    stopA();
    const stopEarly = client.subscribe(destination, owner());
    assert.equal(denied, 3, "owner cũ còn tồn tại nên chưa tự thử lại");
    stopB(); stopEarly();
    const stopNew = client.subscribe(destination, listener({ onMessage: () => { received++; } }));
    const stopShared = client.subscribe(destination, listener());
    assert.equal(denied, 3);
    assert.ok(wire.subscriptions.has(destination), "lần mở mới phải hỏi lại backend");
    assert.equal(wire.subscribeCalls.filter(value => value === destination).length, 2);
    stopA(); stopB(); stopEarly();
    assert.ok(wire.subscriptions.has(destination), "cleanup cũ không được xóa đăng ký mới");
    oldSubscription.receive({ body: '{"id":1}' });
    wire.subscriptions.get(destination).receive({ body: '{"id":2}' });
    assert.equal(received, 1);
    stopNew();
    assert.ok(wire.subscriptions.has(destination), "listener còn lại vẫn dùng cùng kênh");
    stopShared(); assert.equal(wire.subscriptions.has(destination), false);
    assert.equal(wire.active, true);
    client.dispose();
  });
}

test("kênh duy nhất bị từ chối dừng reconnect; cleanup xong có thể mở socket mới trong cùng phiên", () => {
  const { client, state } = setup();
  const destination = "/topic/groups/1/messages";
  const stop = client.subscribe(destination, listener());
  const old = state.clients[0]; old.connect();
  old.options.onStompError({ headers: { message: "NOT_FOUND", "receipt-id": old.subscriptions.get(destination).headers.receipt }, body: "Không tìm thấy nhóm" });
  assert.equal(old.active, false);
  stop();
  client.subscribe(destination, listener());
  assert.equal(state.clients.length, 2);
  const next = state.clients[1]; next.connect();
  assert.ok(next.subscriptions.has(destination));
  old.options.onWebSocketClose(); stop();
  assert.equal(next.active, true);
  client.dispose();
});

test("sự kiện và lỗi 401 của socket phiên cũ không tác động phiên mới", () => {
  const { client, state } = setup();
  let received = 0;
  client.subscribe("/user/queue/notifications", listener({ onMessage: () => { received++; } }));
  const wire = state.clients[0]; wire.connect();
  state.version = 2; state.token = "new-test-token";
  wire.subscriptions.get("/user/queue/notifications").receive({ body: '{"id":1}' });
  wire.options.onStompError({ headers: { message: "UNAUTHORIZED" }, body: "Phiên cũ" });
  assert.equal(received, 0); assert.equal(state.redirects, 0);
  wire.options.beforeConnect(); assert.equal(wire.active, false);
});

test("setup/cleanup/setup của Strict Mode vẫn có kết nối mới và bỏ callback socket cũ", () => {
  const { client, state } = setup();
  const stop = client.subscribe("/user/queue/notifications", listener());
  const old = state.clients[0]; old.connect(); client.dispose(); stop();
  let connected = 0;
  client.subscribe("/user/queue/notifications", listener({ onConnect: () => { connected++; } }));
  const next = state.clients[1]; next.connect(); old.options.onWebSocketClose();
  assert.equal(connected, 1); assert.equal(next.active, true);
  client.dispose();
});

test("cleanup khi socket đã đóng không gọi unsubscribe trên socket chết", () => {
  const { client, state } = setup();
  const stop = client.subscribe("/user/queue/notifications", listener());
  const wire = state.clients[0]; wire.connect(); wire.connected = false; wire.options.onWebSocketClose();
  assert.doesNotThrow(stop); assert.equal(wire.active, false);
});
