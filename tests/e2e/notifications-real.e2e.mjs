// Tích hợp thật với backend và PostgreSQL kiểm thử riêng; chạy có chủ đích bằng E2E_REAL_NOTIFICATIONS=1.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdir } from "node:fs/promises";
import { test } from "node:test";
import { chromium } from "playwright-core";

const FE = process.env.E2E_FE_URL ?? "http://127.0.0.1:31221";
const API = process.env.E2E_API_URL ?? "http://127.0.0.1:18021";

test("FE #21 — REST và STOMP với Spring Boot/PostgreSQL thật", {
  skip: process.env.E2E_REAL_NOTIFICATIONS !== "1", timeout: 90000,
}, async (t) => {
  const container = process.env.E2E_DB_CONTAINER ?? "teamsync-fe21-test-db";
  assert.match(container, /^teamsync-fe21-test-[a-z0-9-]+$/);
  const run = Date.now();
  async function request(path, token, body, method = body ? "POST" : "GET") {
    const response = await fetch(`${API}${path}`, {
      method, headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(body ? { "Content-Type": "application/json" } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
    const result = await response.json();
    assert.ok(response.ok, `${method} ${path}: ${response.status} ${result.detail ?? ""}`);
    return result;
  }
  async function account(label) {
    const credentials = { email: `fe21.${label}.${run}@example.test`, password: "Fe21Test@123" };
    const user = await request("/api/auth/register", null, { ...credentials, fullName: `FE21 ${label}`, confirmPassword: credentials.password });
    const session = await request("/api/auth/login", null, credentials);
    return { id: user.id, token: session.accessToken };
  }
  const leader = await account("Leader");
  const member = await account("Member");
  const group = await request("/api/groups", leader.token, { name: `Kiểm thử FE21 ${run}`, description: "Dữ liệu chỉ trong container test" });
  for (const id of [leader.id, member.id, group.id]) assert.ok(Number.isSafeInteger(id) && id > 0);
  execFileSync("docker", ["exec", container, "psql", "-U", "fe21_test", "-d", "teamsync_fe21", "-c",
    `INSERT INTO group_members (group_id,user_id,role,joined_at) VALUES (${group.id},${member.id},'MEMBER',NOW()) ON CONFLICT DO NOTHING`],
  { windowsHide: true, stdio: "pipe" });
  const due = new Date(Date.now() + 3 * 86400000).toLocaleDateString("en-CA", { timeZone: "Asia/Ho_Chi_Minh" });
  const createTask = (suffix) => request(`/api/groups/${group.id}/tasks`, leader.token,
    { title: `Tích hợp thông báo ${run} ${suffix}`, dueDate: due, assigneeId: member.id });
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  t.after(() => browser.close());
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await context.addCookies([{ name: "teamsync_token", value: member.token, url: FE }]);
  const page = await context.newPage(); page.setDefaultTimeout(15000);
  const errors = [], destinations = new Set();
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("websocket", (ws) => ws.on("framesent", (frame) => {
    const payload = frame.payload.toString();
    if (payload.startsWith("SUBSCRIBE")) {
      const destination = payload.match(/\ndestination:([^\n]+)/)?.[1];
      if (destination) destinations.add(destination);
    }
  }));
  await page.goto(`${FE}/dashboard`);
  await page.getByRole("button", { name: "Thông báo, 0 chưa đọc", exact: true }).waitFor();
  await page.getByRole("button", { name: /^Thông báo/ }).click();
  await page.getByText("Bạn chưa có thông báo nào.", { exact: true }).waitFor();
  // Chờ SUBSCRIBE thật trước khi tạo sự kiện nghiệp vụ.
  const until = Date.now() + 15000;
  while (!destinations.has("/user/queue/notifications")) {
    assert.ok(Date.now() < until, "Không có SUBSCRIBE kênh cá nhân");
    await new Promise((done) => setTimeout(done, 30));
  }
  const task = await createTask("STOMP");
  await page.getByRole("button", { name: "Thông báo, 1 chưa đọc", exact: true }).waitFor();
  const target = page.getByRole("list", { name: "Danh sách thông báo" }).getByRole("button", { name: /Mở thông báo:.*STOMP/ });
  await target.waitFor();
  await mkdir("test-results/notifications", { recursive: true });
  await page.screenshot({ path: "test-results/notifications/fe21-backend-that.png" });
  const initial = await request("/api/notifications", member.token);
  assert.equal(initial.totalItems, 1); assert.equal(initial.items[0].isRead, false);
  await target.click();
  await page.waitForURL(`**/groups/${group.id}/tasks/${task.id}`);
  const read = await request("/api/notifications", member.token);
  assert.equal(read.items[0].isRead, true); assert.ok(read.items[0].readAt);
  const replay = await request(`/api/notifications/${read.items[0].id}/read`, member.token, undefined, "PATCH");
  assert.equal(replay.readAt, read.items[0].readAt);
  await createTask("read-all-1"); await createTask("read-all-2");
  await page.getByRole("button", { name: "Thông báo, 2 chưa đọc", exact: true }).waitFor();
  await page.getByRole("button", { name: /^Thông báo/ }).click();
  await page.getByRole("button", { name: "Chưa đọc", exact: true }).click();
  await page.getByRole("button", { name: "Đánh dấu tất cả đã đọc", exact: true }).click();
  await page.getByRole("button", { name: "Thông báo, 0 chưa đọc", exact: true }).waitFor();
  await page.getByText("Bạn không có thông báo chưa đọc.", { exact: true }).waitFor();
  const final = await request("/api/notifications?isRead=false", member.token);
  assert.equal(final.totalItems, 0);
  assert.deepEqual(errors, []);
});
