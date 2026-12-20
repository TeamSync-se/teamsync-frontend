import assert from "node:assert/strict";
import { test } from "node:test";
import { loadSource } from "./support/load-ts.mjs";

const format = loadSource("src/features/notifications/format.ts");
const queries = loadSource("src/features/notifications/queries.ts");
const item = { id: 1, groupId: 2, type: "TASK_ASSIGNED", targetType: "TASK", targetId: 3,
  content: "<script>nội dung chỉ là văn bản</script>", isRead: false, readAt: null, createdAt: "2026-12-19T01:00:00Z" };

test("đích chỉ dùng TASK/MEETING và ID nguyên dương biểu diễn chính xác", () => {
  assert.equal(format.notificationTarget(item), "/groups/2/tasks/3");
  assert.equal(format.notificationTarget({ ...item, targetType: "MEETING" }), "/groups/2/meetings/3");
  for (const invalid of [0, -1, 1.5, NaN, Infinity, Number.MAX_SAFE_INTEGER + 1]) {
    assert.equal(format.notificationTarget({ ...item, groupId: invalid }), null);
    assert.equal(format.notificationTarget({ ...item, targetId: invalid }), null);
  }
  assert.equal(format.notificationTarget({ ...item, targetType: "https://ngoai.example" }), null);
});

test("payload STOMP kiểm tra đủ trường; không lấy content làm route", () => {
  assert.equal(format.isNotification(item), true);
  for (const invalid of [null, [], { ...item, isRead: "false" }, { ...item, readAt: undefined }, { ...item, id: -1 }]) {
    assert.equal(format.isNotification(invalid), false);
  }
  assert.match(format.notificationTime(item.createdAt), /08:00/);
});

test("dùng response PATCH giữ readAt và metadata chờ REST đồng bộ", () => {
  const page = { items: [item], page: 2, size: 20, totalItems: 42, totalPages: 3 };
  const saved = { ...item, isRead: true, readAt: "2026-12-19T01:02:03.123456Z" };
  const next = queries.applyReadResponse(page, saved);
  assert.equal(next.items[0].readAt, saved.readAt);
  assert.equal(page.items[0].isRead, false);
  assert.equal(next.totalItems, 42);
  assert.equal(queries.applyReadResponse(next, saved).items[0].readAt, saved.readAt);
});

test("lọc all bỏ isRead; query đếm tách riêng và PATCH không gửi body", async () => {
  const calls = [];
  const api = loadSource("src/features/notifications/api.ts", {
    "@/lib/api-client": { apiFetch: async (...args) => { calls.push(args); return {}; }, ApiError: Error },
    "@/features/notifications/format": format,
  });
  await api.getNotifications("all");
  await api.getNotifications("unread", 0, 1);
  await api.getNotifications("read", 2, 20);
  await api.markNotificationRead(1);
  await api.markAllNotificationsRead();
  assert.equal(calls[0][1].query.isRead, undefined);
  assert.equal(calls[1][1].query.isRead, false);
  assert.equal(calls[1][1].query.size, 1);
  assert.equal(calls[2][1].query.isRead, true);
  assert.equal(calls[3][0], "/api/notifications/1/read");
  assert.equal(calls[3][1].body, undefined);
  assert.equal(calls[4][0], "/api/notifications/read-all");
  assert.notDeepEqual(queries.notificationKeys.list("unread", 0), queries.notificationKeys.unread);
  await assert.rejects(api.markNotificationRead(0));
});

test("response 401 của phiên cũ không xóa phiên mới hoặc redirect", async () => {
  let version = 1;
  let resolve;
  let cleared = 0;
  let redirects = 0;
  const api = loadSource("src/lib/api-client.ts", {
    "@/lib/env": { getApiUrl: () => "https://teamsync.example" },
    "@/lib/session": { getAccessToken: () => `token-${version}`, getSessionVersion: () => version, clearSession: () => { cleared++; } },
  }, { fetch: () => new Promise((done) => { resolve = done; }), window: { location: { pathname: "/dashboard", search: "", assign: () => { redirects++; } } } });
  const pending = api.apiFetch("/api/notifications");
  version = 2;
  resolve(new Response("", { status: 401 }));
  await assert.rejects(pending, (error) => error.name === "AbortError");
  assert.equal(cleared, 0);
  assert.equal(redirects, 0);
});

test("phiên đổi trong lúc đọc JSON: bỏ cả response thành công cũ", async () => {
  let version = 1;
  let resolveJson;
  const api = loadSource("src/lib/api-client.ts", {
    "@/lib/env": { getApiUrl: () => "https://teamsync.example" },
    "@/lib/session": { getAccessToken: () => `token-${version}`, getSessionVersion: () => version },
  }, { fetch: async () => ({ ok: true, status: 200, json: () => new Promise((done) => { resolveJson = done; }) }) });
  const pending = api.apiFetch("/api/notifications");
  await new Promise((done) => setImmediate(done));
  version = 2;
  resolveJson({ items: [item] });
  await assert.rejects(pending, (error) => error.name === "AbortError");
});
