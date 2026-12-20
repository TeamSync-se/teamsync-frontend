// Chạy FE đã build bằng NEXT_PUBLIC_API_URL trùng E2E_API_URL; HTTP/STOMP ở đây là fixture.
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { test } from "node:test";
import { chromium } from "playwright-core";
import { FE_URL, notification, notificationFixture } from "../support/notification-browser.mjs";

const directory = "test-results/notifications";
const row = (page, id) => page.getByRole("list", { name: "Danh sách thông báo" }).getByRole("listitem").filter({ hasText: `Thông báo thử ${id}` });
const waitFor = async (check) => {
  const until = Date.now() + 12000;
  while (!(await check())) {
    if (Date.now() > until) throw new Error("Hết thời gian chờ điều kiện kiểm tra");
    await new Promise((done) => setTimeout(done, 30));
  }
};

test("FE #21 — trình duyệt với fixture REST/STOMP", { timeout: 240000 }, async (t) => {
  const browser = await chromium.launch({ channel: process.env.E2E_BROWSER ?? "chrome", headless: true });
  t.after(() => browser.close());
  await mkdir(directory, { recursive: true });
  let number = 0;
  async function scenario(name, run, options) {
    await t.test(name, async () => {
      const app = await notificationFixture(browser, options);
      try { await app.go(); await run(app); assert.deepEqual(app.state.pageErrors, []); }
      catch (error) { await app.page.screenshot({ path: `${directory}/failure-${++number}.png` }).catch(() => {}); throw error; }
      finally { app.state.release?.(); app.state.releasePatch?.(); await app.context.close(); }
    });
  }

  await scenario("mở không PATCH; đúng tổng/phân trang; bộ lọc reset trang và huy hiệu", async ({ page, state, open }) => {
    await open();
    await row(page, 544).waitFor();
    assert.equal(await page.getByRole("list", { name: "Danh sách thông báo" }).getByRole("listitem").count(), 20);
    assert.ok(await page.getByText("45 thông báo · Trang 1/3").isVisible());
    assert.equal(state.patches.length, 0);
    await page.getByRole("dialog", { name: "Thông báo", exact: true }).getByRole("button", { name: "Trang sau", exact: true }).click();
    await page.getByText("45 thông báo · Trang 2/3").waitFor();
    await page.getByRole("button", { name: "Chưa đọc", exact: true }).click();
    await page.getByText("36 thông báo · Trang 1/2").waitFor();
    assert.equal(state.patches.length, 0);
    await page.screenshot({ path: `${directory}/fe21-desktop.png` });
  });

  await scenario("lỗi một mục cho thử lại/mở nội dung; không đánh dấu sai khi chọn mở", async ({ page, state, open }) => {
    state.patchStatus = 500;
    await open(); await row(page, 544).waitFor();
    await row(page, 544).getByRole("button", { name: /^Mở thông báo/ }).click();
    await row(page, 544).getByRole("button", { name: "Mở nội dung", exact: true }).waitFor();
    assert.ok(await row(page, 544).getByText("Chưa đọc", { exact: true }).isVisible());
    await row(page, 544).getByRole("button", { name: "Mở nội dung", exact: true }).click();
    await page.waitForURL("**/groups/1/tasks/11");
    assert.equal(await page.getByRole("dialog", { name: "Thông báo", exact: true }).count(), 0);
    assert.equal(state.patches.length, 1);
  });

  await scenario("PATCH thành công: phản hồi readAt; mở lại cùng URL không PATCH và vẫn đóng bảng", async ({ page, state, open }) => {
    await open(); await row(page, 544).waitFor();
    await row(page, 544).getByRole("button", { name: /^Mở thông báo/ }).click();
    await page.waitForURL("**/groups/1/tasks/11");
    assert.equal(state.items.find((item) => item.id === 544).readAt, "2026-12-19T01:02:03.123456Z");
    await open(); await row(page, 544).getByText("Đã đọc", { exact: true }).waitFor();
    await row(page, 544).getByRole("button", { name: /^Mở thông báo/ }).click();
    await waitFor(async () => await page.getByRole("dialog", { name: "Thông báo", exact: true }).count() === 0);
    assert.equal(state.patches.length, 1);
  });

  await scenario("PATCH thành công vẫn mở đích ngay khi GET nền còn chờ", async ({ page, state, open }) => {
    state.hold = ({ size }) => state.patches.length > 0 && size === 20;
    await open(); await row(page, 544).waitFor();
    await row(page, 544).getByRole("button", { name: /^Mở thông báo/ }).click();
    await page.waitForURL("**/groups/1/tasks/11");
    assert.equal(await page.getByRole("dialog", { name: "Thông báo", exact: true }).count(), 0);
    assert.equal(state.patches.length, 1);
  });

  await scenario("read-all ngoài trang: có thông báo mới đồng thời thì huy hiệu lấy lại từ REST", async ({ page, state, open }) => {
    state.afterReadAll = (items) => items.unshift(notification(999));
    await open(); await row(page, 544).waitFor();
    await page.getByRole("button", { name: "Chưa đọc", exact: true }).click();
    await page.getByRole("dialog", { name: "Thông báo", exact: true }).getByRole("button", { name: "Trang sau", exact: true }).click();
    await page.getByText("36 thông báo · Trang 2/2").waitFor();
    await page.getByRole("button", { name: "Đánh dấu tất cả đã đọc", exact: true }).click();
    await page.getByRole("button", { name: "Thông báo, 1 chưa đọc", exact: true }).waitFor();
    await page.getByText("1 thông báo · Trang 1/1").waitFor();
    await row(page, 999).waitFor();
    assert.equal(state.items.filter((item) => !item.isRead).length, 1);
    assert.equal(state.patches.filter((item) => item.path.endsWith("read-all")).length, 1);
  });

  await scenario("PATCH xong GET lỗi: nút tải lại chỉ GET, không gửi lại PATCH", async ({ page, state, open }) => {
    state.failRefreshAfterPatch = true;
    await open(); await row(page, 544).waitFor();
    await page.getByRole("button", { name: "Đánh dấu tất cả đã đọc", exact: true }).click();
    await page.getByText(/Đã lưu thay đổi nhưng chưa tải lại được dữ liệu/).waitFor();
    const count = state.patches.length;
    state.listStatus = state.countStatus = 200;
    await page.getByRole("button", { name: "Thử tải lại", exact: true }).click();
    await page.getByRole("button", { name: "Thông báo, 0 chưa đọc", exact: true }).waitFor();
    assert.equal(state.patches.length, count);
    assert.ok(await page.getByRole("button", { name: "Đánh dấu tất cả đã đọc", exact: true }).isDisabled());
  });

  await scenario("PATCH 404: thông báo bị loại, hiện lý do và đồng bộ danh sách", async ({ page, state, open }) => {
    state.patchStatus = 404;
    await open(); await row(page, 544).waitFor();
    await row(page, 544).getByRole("button", { name: /^Mở thông báo/ }).click();
    await page.getByText(/Thông báo không còn tồn tại hoặc bạn không thể truy cập/).waitFor();
    await waitFor(async () => await row(page, 544).count() === 0);
    assert.equal(page.url(), `${FE_URL}/dashboard`);
  });

  await scenario("ID/loại đích sai vẫn hiển thị văn bản, không PATCH/điều hướng", async ({ page, state, open }) => {
    await open(); await row(page, 544).waitFor();
    await row(page, 544).getByRole("button", { name: /^Mở thông báo/ }).click();
    await page.getByText("Không thể mở nội dung vì loại đích hoặc ID không hợp lệ.").waitFor();
    assert.equal(state.patches.length, 0);
    assert.equal(page.url(), `${FE_URL}/dashboard`);
  }, { items: [notification(544, { targetType: "UNSUPPORTED", targetId: -1 })] });

  await scenario("MEETING điều hướng đúng đường dẫn và đóng bảng", async ({ page, state, open }) => {
    await open(); await row(page, 544).waitFor();
    await row(page, 544).getByRole("button", { name: /^Mở thông báo/ }).click();
    await page.waitForURL("**/groups/1/meetings/21");
    assert.equal(state.patches.length, 1);
    assert.equal(await page.getByRole("dialog", { name: "Thông báo", exact: true }).count(), 0);
  }, { items: [notification(544, { type: "MEETING_INVITED", targetType: "MEETING", targetId: 21 })] });

  await scenario("STOMP trùng/đến muộn không tăng sai số hoặc quay về chưa đọc; chat dùng chung socket", async ({ page, state, open, emit }) => {
    await waitFor(() => state.sockets.some((socket) => socket.subscriptions.has("/user/queue/notifications")));
    await open(); await row(page, 544).waitFor();
    const fresh = notification(999);
    state.items.unshift(fresh);
    emit(fresh); emit(fresh);
    await page.getByRole("button", { name: "Thông báo, 37 chưa đọc", exact: true }).waitFor();
    await row(page, 999).waitFor();
    assert.equal(await row(page, 999).count(), 1);
    await row(page, 999).getByRole("button", { name: /^Mở thông báo/ }).click();
    await page.waitForURL("**/groups/1/tasks/11");
    emit({ ...fresh, isRead: false, readAt: null });
    await open(); await row(page, 999).getByText("Đã đọc", { exact: true }).waitFor();
    await page.getByRole("button", { name: "Đóng thông báo", exact: true }).click();
    await page.getByRole("link", { name: "Nhắn tin", exact: true }).click();
    await page.waitForURL("**/groups/1/chat");
    await waitFor(() => state.sockets.some((socket) => socket.subscriptions.has("/topic/groups/1/messages")));
    assert.equal(state.sockets.filter((socket) => !socket.closed).length, 1);
  });

  await scenario("đổi tài khoản khi GET cũ đang chờ: đóng bảng, bỏ cache A, đăng ký phiên B", async ({ page, state, context, open, emit }) => {
    state.hold = ({ account, size }) => account === "A" && size === 20;
    await open(); await waitFor(() => Boolean(state.release));
    await context.addCookies([{ name: "teamsync_token", value: "fixture-B", url: FE_URL }]);
    await page.evaluate(() => window.dispatchEvent(new Event("focus")));
    await page.getByText("Tài khoản B", { exact: true }).waitFor({ state: "attached" });
    state.release(); state.hold = null;
    assert.equal(await page.getByRole("dialog", { name: "Thông báo", exact: true }).count(), 0);
    emit(notification(777), "A");
    await open(); await page.getByText("Thông báo riêng tài khoản B", { exact: true }).waitFor();
    assert.equal(await page.getByText("Thông báo thử 544", { exact: true }).count(), 0);
    await waitFor(() => state.sockets.some((socket) => socket.account === "B" && socket.subscriptions.has("/user/queue/notifications")));
    assert.equal(state.sockets.filter((socket) => !socket.closed && socket.account === "A").length, 0);
  });

  await scenario("360px: nội dung dài không tràn, bàn phím đóng và trả focus về chuông", async ({ page, open }) => {
    await open(); await page.getByText(/Nội dung dài/).waitFor();
    const sizes = await page.evaluate(() => ({ viewport: innerWidth, width: document.documentElement.scrollWidth,
      panel: document.querySelector('[role="dialog"]').getBoundingClientRect().width }));
    assert.ok(sizes.width <= sizes.viewport);
    assert.ok(sizes.panel <= 328);
    await page.screenshot({ path: `${directory}/fe21-long-content-360.png` });
    await page.keyboard.press("Escape");
    assert.equal(await page.getByRole("button", { name: /^Thông báo/ }).evaluate((button) => button === document.activeElement), true);
  }, { viewport: { width: 360, height: 900 }, items: [notification(544, { content: "Nội dung dài " + "a".repeat(500) })] });

  await scenario("đang tải rồi rỗng: không PATCH tự động và khóa read-all khi tổng chưa đọc = 0", async ({ page, state, open }) => {
    state.hold = ({ size }) => size === 20;
    await open();
    await page.getByText("Đang tải thông báo…", { exact: true }).waitFor();
    await waitFor(() => Boolean(state.release));
    state.hold = null; state.release();
    await page.getByText("Bạn chưa có thông báo nào.", { exact: true }).waitFor();
    assert.ok(await page.getByRole("button", { name: "Đánh dấu tất cả đã đọc", exact: true }).isDisabled());
    assert.equal(state.patches.length, 0);
  }, { items: [] });

  await scenario("400 có lỗi tham số, không hiện rỗng; main vẫn dùng được", async ({ page, state, open }) => {
    state.listStatus = 400;
    await open();
    await page.getByText("Tham số thông báo không hợp lệ", { exact: true }).waitFor();
    assert.equal(await page.getByText("Bạn chưa có thông báo nào.", { exact: true }).count(), 0);
    assert.ok(await page.getByRole("heading", { name: "Nhiệm vụ được giao", exact: true }).isVisible());
    state.listStatus = 200;
    await page.getByRole("button", { name: "Thử tải lại", exact: true }).click();
    await row(page, 544).waitFor();
  });

  await scenario("đếm lỗi không chặn danh sách hoặc suy ra đã đọc hết; badge 99+", async ({ page, state, open }) => {
    await page.getByRole("button", { name: "Thông báo, 120 chưa đọc", exact: true }).waitFor();
    assert.ok(await page.getByText("99+", { exact: true }).isVisible());
    state.countStatus = 500;
    await open(); await row(page, 619).waitFor();
    await page.getByRole("button", { name: "Tải lại thông báo", exact: true }).click();
    await page.getByText(/Không tải được số chưa đọc|Không tải lại được dữ liệu/).waitFor();
    assert.ok(await page.getByRole("button", { name: "Đánh dấu tất cả đã đọc", exact: true }).isEnabled());
    assert.ok(await row(page, 619).isVisible());
  }, { items: Array.from({ length: 120 }, (_, i) => notification(500 + i)).reverse() });

  await scenario("bấm hai lần trên mục đang PATCH chỉ gửi một yêu cầu", async ({ page, state, open }) => {
    state.holdPatch = true;
    await open(); await row(page, 544).waitFor();
    await row(page, 544).getByRole("button", { name: /^Mở thông báo/ }).evaluate((button) => { button.click(); button.click(); });
    await waitFor(() => Boolean(state.releasePatch));
    assert.equal(state.patches.length, 1);
    assert.ok(await row(page, 544).getByRole("button", { name: /^Mở thông báo/ }).isDisabled());
    state.holdPatch = false; state.releasePatch();
    await page.waitForURL("**/groups/1/tasks/11");
  });

  await scenario("đóng bảng lúc PATCH chờ không bị kéo sang trang đích sau đó", async ({ page, state, open }) => {
    state.holdPatch = true;
    await open(); await row(page, 544).waitFor();
    await row(page, 544).getByRole("button", { name: /^Mở thông báo/ }).click();
    await waitFor(() => Boolean(state.releasePatch));
    await page.getByRole("button", { name: "Đóng thông báo", exact: true }).click();
    state.holdPatch = false; state.releasePatch();
    await page.getByRole("button", { name: "Thông báo, 35 chưa đọc", exact: true }).waitFor();
    assert.equal(page.url(), `${FE_URL}/dashboard`);
    assert.equal(await page.getByRole("dialog", { name: "Thông báo", exact: true }).count(), 0);
  });

  await scenario("401 của phiên hiện tại xóa cookie, đóng bảng và về login", async ({ page, state, context }) => {
    state.listStatus = 401;
    await page.getByRole("button", { name: /^Thông báo/ }).click();
    await page.waitForURL("**/login**");
    assert.equal((await context.cookies()).some((cookie) => cookie.name === "teamsync_token"), false);
    assert.equal(await page.getByRole("dialog", { name: "Thông báo", exact: true }).count(), 0);
  });

  await scenario("mất socket giữ dữ liệu; nối lại GET bù thông báo lúc ngoại tuyến", async ({ page, state, open }) => {
    await open(); await row(page, 544).waitFor();
    await waitFor(() => state.sockets.some((socket) => socket.subscriptions.has("/user/queue/notifications")));
    const socket = state.sockets.find((socket) => !socket.closed);
    await socket.ws.close({ code: 1011, reason: "Fixture ngắt mạng" });
    await page.getByText(/Đang nối lại thông báo thời gian thực/).waitFor();
    assert.ok(await row(page, 544).isVisible());
    state.items.unshift(notification(999));
    await row(page, 999).waitFor();
    await page.getByRole("button", { name: "Thông báo, 37 chưa đọc", exact: true }).waitFor();
  });

  await scenario("phản hồi bộ lọc cũ đến muộn không ghi đè bộ lọc mới", async ({ page, state, open }) => {
    state.hold = ({ url, size }) => size === 20 && !url.searchParams.has("isRead");
    await open(); await waitFor(() => Boolean(state.release));
    await page.getByRole("button", { name: "Đã đọc", exact: true }).click();
    await page.getByText("9 thông báo · Trang 1/1").waitFor();
    state.hold = null; state.release();
    assert.equal(await page.getByRole("list", { name: "Danh sách thông báo" }).getByRole("listitem").count(), 9);
    assert.equal(await row(page, 544).count(), 0);
  });

  await scenario("giao diện 360px với năm loại thông báo, chưa đọc/đã đọc rõ ràng", async ({ page, open }) => {
    await open(); await page.getByText(/Bạn được giao nhiệm vụ/).waitFor();
    await page.screenshot({ path: `${directory}/fe21-thong-bao-360.png` });
  }, { viewport: { width: 360, height: 900 }, items: [
    notification(805, { content: "Bạn được giao nhiệm vụ “Hoàn thiện giao diện thông báo” trong nhóm “Đồ án CNPM”." }),
    notification(804, { type: "TASK_UPDATED", content: "Hạn chót nhiệm vụ “Kiểm thử tích hợp” vừa được cập nhật." }),
    notification(803, { type: "TASK_DEADLINE_SOON", content: "Nhiệm vụ “Chuẩn bị báo cáo” sắp đến hạn vào ngày mai." }),
    notification(802, { type: "MEETING_INVITED", targetType: "MEETING", targetId: 21, content: "Bạn được mời bình chọn thời gian cuộc họp “Tổng kết sprint”." }),
    notification(801, { type: "MEETING_CONFIRMED", targetType: "MEETING", targetId: 21, content: "Cuộc họp “Kiểm tra tiến độ” đã chốt lịch.", isRead: true, readAt: "2026-12-19T01:01:00Z" }),
  ] });
});
