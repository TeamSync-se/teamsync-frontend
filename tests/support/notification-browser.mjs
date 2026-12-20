// Fixture HTTP/STOMP đúng hợp đồng; không dùng token/tài khoản thật.
export const FE_URL = process.env.E2E_FE_URL ?? "http://127.0.0.1:31221";
export const API_URL = process.env.E2E_API_URL ?? "http://127.0.0.1:18021";
export const stamp = "2026-12-19T01:00:00Z";
export const notification = (id, extra = {}) => ({
  id, groupId: 1, type: "TASK_ASSIGNED", targetType: "TASK", targetId: 11,
  content: `Thông báo thử ${id}`, isRead: false, readAt: null, createdAt: stamp, ...extra,
});
const pageOf = (items, page = 0, size = 20) => ({
  items: items.slice(page * size, (page + 1) * size), page, size,
  totalItems: items.length, totalPages: Math.ceil(items.length / size),
});

export async function notificationFixture(browser, options = {}) {
  const context = await browser.newContext({
    viewport: options.viewport ?? { width: 1280, height: 900 }, locale: "vi-VN", timezoneId: "America/Los_Angeles",
  });
  await context.addCookies([{ name: "teamsync_token", value: "fixture-A", url: FE_URL }]);
  const page = await context.newPage();
  page.setDefaultTimeout(12000);
  const state = {
    items: options.items ?? Array.from({ length: 45 }, (_, i) => notification(500 + i, {
      isRead: i % 5 === 0, readAt: i % 5 === 0 ? stamp : null,
    })).reverse(),
    otherItems: [notification(901, { content: "Thông báo riêng tài khoản B" })],
    listStatus: 200, countStatus: 200, patchStatus: 200, failRefreshAfterPatch: false,
    requests: [], patches: [], sockets: [], pageErrors: [],
    hold: null, release: null, afterReadAll: null, holdPatch: false, releasePatch: null,
  };
  page.on("pageerror", (error) => state.pageErrors.push(error.message));
  await page.route(`${API_URL}/**`, async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const headers = { "Access-Control-Allow-Origin": new URL(FE_URL).origin,
      "Access-Control-Allow-Headers": "Authorization, Content-Type", "Access-Control-Allow-Methods": "GET, PATCH, OPTIONS, POST" };
    const json = async (body, status = 200) => {
      await route.fulfill({ status, headers, contentType: status >= 400 ? "application/problem+json" : "application/json", body: JSON.stringify(body) }).catch(() => {});
    };
    const problem = (status) => json({ status, code: status === 401 ? "UNAUTHORIZED" : status === 404 ? "NOT_FOUND" : status === 400 ? "BAD_REQUEST" : "INTERNAL_ERROR",
      detail: status === 404 ? "Không tìm thấy thông báo" : status === 401 ? "Phiên đã hết hạn" : status === 400 ? "Tham số thông báo không hợp lệ" : "Máy chủ thông báo đang gặp lỗi" }, status);
    if (request.method() === "OPTIONS") { await route.fulfill({ status: 204, headers }); return; }
    const account = request.headers().authorization === "Bearer fixture-B" ? "B" : "A";
    state.requests.push({ method: request.method(), path: url.pathname, query: url.search, account });
    if (url.pathname === "/api/users/me") return json({ id: account === "A" ? 1 : 2,
      fullName: `Tài khoản ${account}`, email: `${account}@example.test`, createdAt: stamp });
    if (url.pathname === "/api/groups") return json([{ id: 1, name: "Nhóm thử thông báo", myRole: "LEADER", memberCount: 2, createdAt: stamp }]);
    if (url.pathname === "/api/dashboard") return json({ tasks: pageOf([]), upcomingDeadlines: { items: [], totalItems: 0 }, upcomingMeetings: { items: [], totalItems: 0 } });
    if (url.pathname === "/api/groups/1") return json({ id: 1, name: "Nhóm thử thông báo", description: null, myRole: "LEADER", memberCount: 2, createdAt: stamp });
    if (url.pathname === "/api/groups/1/tasks/11") return json({ id: 11, groupId: 1, title: "Đích nhiệm vụ thử", description: null,
      status: "TODO", dueDate: "2026-12-30", assignee: { id: 1, fullName: "Tài khoản A" }, creator: { id: 1, fullName: "Tài khoản A" }, createdAt: stamp, updatedAt: stamp });
    if (url.pathname === "/api/groups/1/members") return json([{ userId: 1, fullName: "Tài khoản A", role: "LEADER", joinedAt: stamp }]);
    if (/\/meetings\/\d+$/.test(url.pathname)) return problem(404);
    if (!url.pathname.startsWith("/api/notifications")) return json(pageOf([]));
    const items = account === "A" ? state.items : state.otherItems;
    if (request.method() === "GET") {
      const size = Number(url.searchParams.get("size") ?? 20);
      const status = size === 1 ? state.countStatus : state.listStatus;
      const filter = url.searchParams.get("isRead");
      const result = pageOf(items.filter((item) => filter === null || item.isRead === (filter === "true")), Number(url.searchParams.get("page") ?? 0), size);
      if (state.hold?.({ url, account, size })) await new Promise((resolve) => { state.release = resolve; });
      if (status !== 200) return problem(status);
      return json(result);
    }
    state.patches.push({ path: url.pathname, account });
    if (state.holdPatch) await new Promise((resolve) => { state.releasePatch = resolve; });
    if (state.patchStatus !== 200) {
      if (state.patchStatus === 404) state.items = state.items.filter((item) => !url.pathname.includes(`/${item.id}/`));
      return problem(state.patchStatus);
    }
    if (url.pathname.endsWith("/read-all")) {
      let updatedCount = 0;
      for (const item of items) {
        if (!item.isRead) { item.isRead = true; item.readAt = "2026-12-19T01:02:03Z"; updatedCount++; }
      }
      state.afterReadAll?.(items);
      if (state.failRefreshAfterPatch) state.listStatus = state.countStatus = 500;
      return json({ updatedCount });
    }
    const item = items.find((item) => url.pathname === `/api/notifications/${item.id}/read`);
    if (!item) return problem(404);
    if (!item.isRead) { item.isRead = true; item.readAt = "2026-12-19T01:02:03.123456Z"; }
    if (state.failRefreshAfterPatch) state.listStatus = state.countStatus = 500;
    return json(item);
  });
  await page.routeWebSocket(`${API_URL.replace(/^http/, "ws")}/ws`, (ws) => {
    const socket = { ws, subscriptions: new Map(), account: null, closed: false };
    state.sockets.push(socket);
    ws.onClose(() => { socket.closed = true; });
    ws.onMessage((raw) => {
      for (const frame of raw.toString().split("\0")) {
        const [head] = frame.trimStart().split("\n\n");
        const [command, ...headerLines] = head.split("\n");
        const headers = Object.fromEntries(headerLines.map((line) => {
          const at = line.indexOf(":"); return [line.slice(0, at), line.slice(at + 1)];
        }));
        if (command === "CONNECT" || command === "STOMP") {
          socket.account = headers.Authorization === "Bearer fixture-B" ? "B" : "A";
          ws.send("CONNECTED\nversion:1.2\nheart-beat:0,0\n\n\0");
        } else if (command === "SUBSCRIBE") {
          socket.subscriptions.set(headers.destination, { id: headers.id, receipt: headers.receipt });
          if (headers.receipt) ws.send(`RECEIPT\nreceipt-id:${headers.receipt}\n\n\0`);
        } else if (command === "UNSUBSCRIBE") {
          for (const [key, subscription] of socket.subscriptions) if (subscription.id === headers.id) socket.subscriptions.delete(key);
        } else if (command === "DISCONNECT") {
          if (headers.receipt) ws.send(`RECEIPT\nreceipt-id:${headers.receipt}\n\n\0`);
        }
      }
    });
  });
  const emit = (item, account = "A") => {
    for (const socket of state.sockets) {
      const sub = socket.subscriptions.get("/user/queue/notifications");
      if (!socket.closed && socket.account === account && sub) socket.ws.send(
        `MESSAGE\nsubscription:${sub.id}\ndestination:/user/queue/notifications\nmessage-id:fixture-${item.id}\ncontent-type:application/json\n\n${JSON.stringify(item)}\0`,
      );
    }
  };
  const open = async () => {
    await page.getByRole("button", { name: /^Thông báo/ }).click();
    await page.getByRole("dialog", { name: "Thông báo", exact: true }).waitFor();
  };
  const go = async () => {
    await page.goto(`${FE_URL}/dashboard`);
    await page.getByText("Tài khoản A", { exact: true }).waitFor({ state: "attached" });
    await page.waitForFunction(() => document.querySelector('[aria-label^="Thông báo,"]'));
  };
  return { state, context, page, emit, open, go };
}
