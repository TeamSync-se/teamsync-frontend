// HTTP/STOMP là fixture; kiểm tra hồi quy giao diện chat/thread khi dùng transport chung.
import assert from "node:assert/strict";
import { test } from "node:test";
import { chromium } from "playwright-core";
import { API_URL, FE_URL, stamp } from "../support/notification-browser.mjs";
import { conversationFixture } from "../support/conversation-browser.mjs";

const THREAD = "/topic/groups/1/thread-messages";
const CHAT = "/topic/groups/1/messages";
const PRIVATE = "/user/queue/notifications";
const waitFor = async (check) => {
  const until = Date.now() + 18000;
  while (!(await check())) {
    if (Date.now() > until) throw new Error("Hết thời gian chờ điều kiện hồi quy");
    await new Promise((done) => setTimeout(done, 30));
  }
};

test("FE #21 — hồi quy chat/thread trên socket chung", { timeout: 90000 }, async (t) => {
  const browser = await chromium.launch({ channel: process.env.E2E_BROWSER ?? "chrome", headless: true });
  t.after(() => browser.close());
  async function scenario(name, run) {
    await t.test(name, async () => {
      const app = await conversationFixture(browser);
      try { await app.go(); await run(app); assert.deepEqual(app.state.pageErrors, []); }
      finally { await app.context.close(); }
    });
  }

  await scenario("thread lọc đúng đích, đổi task, bỏ trùng POST/STOMP và tải bù reconnect", async ({ page, state, threads, posts, reply, emitConversation, active, enterThread }) => {
    await enterThread();
    await waitFor(() => active(THREAD).length === 1);
    const original = active(THREAD)[0];
    assert.ok(original.subscriptions.has(PRIVATE));
    const correct = reply(71, 11, "Phản hồi đúng nhiệm vụ 11");
    threads.get(11).unshift(correct);
    emitConversation(THREAD, correct); emitConversation(THREAD, correct);
    await page.getByText(correct.content, { exact: true }).waitFor();
    emitConversation(THREAD, reply(72, 12, "Không hiển thị task 12 trên task 11"));
    emitConversation(THREAD, reply(73, 11, "Không hiển thị resource trên task 11", { targetType: "RESOURCE" }));
    emitConversation(THREAD, reply(74, 11, "Không hiển thị nhóm khác", { groupId: 2 }));
    await page.waitForTimeout(100);
    assert.equal(await page.getByText(correct.content, { exact: true }).count(), 1);
    assert.equal(await page.getByText(/Không hiển thị/).count(), 0);
    await enterThread(543);
    assert.equal(active(THREAD)[0], original);
    const next = reply(75, 12, "Phản hồi đúng nhiệm vụ 12");
    threads.get(12).unshift(next);
    emitConversation(THREAD, reply(76, 11, "Không hiển thị task cũ sau chuyển route"));
    emitConversation(THREAD, next);
    await page.getByText(next.content, { exact: true }).waitFor();
    assert.equal(await page.getByText(correct.content, { exact: true }).count(), 0);
    assert.equal(await page.getByText(/Không hiển thị/).count(), 0);
    const composer = page.getByRole("textbox", { name: "Nội dung phản hồi" });
    await composer.fill("Gửi mới với STOMP về trước POST");
    await page.getByRole("button", { name: "Gửi", exact: true }).click();
    await waitFor(async () => (await composer.inputValue()) === "");
    assert.equal(await page.getByText("Gửi mới với STOMP về trước POST", { exact: true }).count(), 1);
    assert.equal(posts.thread, 1);
    await original.ws.close({ code: 1001, reason: "Kiểm tra reconnect thread" });
    const missed = reply(77, 12, "Phản hồi đến khi ngoại tuyến");
    threads.get(12).unshift(missed);
    await page.getByText(missed.content, { exact: true }).waitFor({ timeout: 18000 });
    await waitFor(() => active(THREAD).length === 1);
    assert.notEqual(active(THREAD)[0], original);
    assert.ok(active(THREAD)[0].subscriptions.has(PRIVATE));
    emitConversation(THREAD, missed);
    await page.waitForTimeout(100);
    assert.equal(await page.getByText(missed.content, { exact: true }).count(), 1);
    assert.equal(state.sockets.filter((socket) => !socket.closed).length, 1);
  });

  await scenario("thread NOT_FOUND: không tự đăng ký lại; vào lại trang sau khôi phục quyền vẫn nhận được phản hồi", async ({ page, active, enterThread, emitConversation, reply }) => {
    let allowed = true;
    await page.route(`${API_URL}/api/groups/1`, (route) => route.fulfill({
      status: allowed ? 200 : 404,
      headers: { "Access-Control-Allow-Origin": new URL(FE_URL).origin },
      contentType: allowed ? "application/json" : "application/problem+json",
      body: JSON.stringify(allowed
        ? { id: 1, name: "Nhóm thử thông báo", description: null, myRole: "LEADER", memberCount: 2, createdAt: stamp }
        : { status: 404, code: "NOT_FOUND", detail: "Không tìm thấy nhóm" }),
    }));
    await enterThread();
    await waitFor(() => active(THREAD).length === 1);
    const rejected = active(THREAD)[0];
    const sub = rejected.subscriptions.get(THREAD);
    allowed = false;
    rejected.ws.send(`ERROR\nmessage:NOT_FOUND\nreceipt-id:${sub.receipt}\ncontent-type:text/plain\n\nKhông tìm thấy nhóm\0`);
    await page.getByRole("textbox", { name: "Nội dung phản hồi" }).waitFor({ state: "hidden" });
    await rejected.ws.close({ code: 1000, reason: "SUBSCRIBE bị từ chối" });
    await waitFor(() => active(PRIVATE).some((socket) => socket !== rejected));
    const restored = active(PRIVATE).find((socket) => socket !== rejected);
    assert.equal(restored.subscriptions.has(THREAD), false, "không tự lặp SUBSCRIBE bị từ chối");
    await page.getByRole("link", { name: "TeamSync", exact: true }).click();
    await page.waitForURL("**/dashboard");
    // Khôi phục cả quyền REST; dùng điều hướng client, không reload trang.
    allowed = true;
    await enterThread();
    await waitFor(() => active(THREAD).length === 1);
    assert.equal(active(THREAD)[0], restored);
    const value = reply(80, 11, "Phản hồi sau khi quyền được khôi phục");
    emitConversation(THREAD, value);
    await page.getByText(value.content, { exact: true }).waitFor();
  });

  await scenario("chat giữ kênh cá nhân, bỏ trùng POST/STOMP, tải bù và hủy kênh khi rời trang", async ({ page, state, chat, posts, message, emitConversation, active }) => {
    await page.goto(`${FE_URL}/groups/1/chat`);
    const composer = page.getByRole("textbox", { name: "Nội dung tin nhắn" });
    await composer.waitFor();
    await waitFor(() => active(CHAT).length === 1);
    const original = active(CHAT)[0];
    assert.ok(original.subscriptions.has(PRIVATE));
    const first = message(71, "Tin nhóm đến trong lúc chuông hoạt động");
    chat.unshift(first); emitConversation(CHAT, first); emitConversation(CHAT, first);
    await page.getByText(first.content, { exact: true }).waitFor();
    assert.equal(await page.getByText(first.content, { exact: true }).count(), 1);
    await composer.fill("Tin gửi với STOMP về trước POST");
    await page.getByRole("button", { name: "Gửi", exact: true }).click();
    await waitFor(async () => (await composer.inputValue()) === "");
    assert.equal(await page.getByText("Tin gửi với STOMP về trước POST", { exact: true }).count(), 1);
    assert.equal(posts.chat, 1);
    await original.ws.close({ code: 1001, reason: "Kiểm tra reconnect chat" });
    const missed = message(72, "Tin nhóm được lưu lúc ngoại tuyến");
    chat.unshift(missed);
    await page.getByText(missed.content, { exact: true }).waitFor({ timeout: 18000 });
    await waitFor(() => active(CHAT).length === 1);
    const next = active(CHAT)[0];
    assert.ok(next.subscriptions.has(PRIVATE));
    await page.getByRole("link", { name: "TeamSync", exact: true }).click();
    await page.waitForURL("**/dashboard");
    await waitFor(() => !next.subscriptions.has(CHAT));
    assert.ok(next.subscriptions.has(PRIVATE));
    assert.equal(next.closed, false);
    assert.equal(state.sockets.filter((socket) => !socket.closed).length, 1);
  });
});
