import assert from "node:assert/strict";
import { test } from "node:test";
import { chromium } from "playwright-core";
import { FE_URL, notification, notificationFixture } from "../support/notification-browser.mjs";

const waitFor = async (check) => {
  const until = Date.now() + 12000;
  while (!(await check())) {
    if (Date.now() > until) throw new Error("Hết thời gian chờ điều kiện kiểm tra");
    await new Promise((done) => setTimeout(done, 30));
  }
};

test("FE #21 — hồi phục đồng bộ và cạnh tranh thao tác", { timeout: 90000 }, async (t) => {
  const browser = await chromium.launch({ channel: process.env.E2E_BROWSER ?? "chrome", headless: true });
  t.after(() => browser.close());
  async function scenario(name, run) {
    await t.test(name, async () => {
      const app = await notificationFixture(browser);
      try { await app.go(); await app.open(); await app.page.getByText("Thông báo thử 544", { exact: true }).waitFor();
        await run(app); assert.deepEqual(app.state.pageErrors, []);
      } finally { app.state.release?.(); app.state.releasePatch?.(); await app.context.close(); }
    });
  }

  for (const recovery of ["manual", "STOMP"]) {
    await scenario(`404 rồi khôi phục quyền qua ${recovery}: GET mới mở khóa, không tự PATCH lại`, async ({ page, state, emit }) => {
      const saved = { ...state.items.find((item) => item.id === 544) };
      const button = page.getByRole("button", { name: "Mở thông báo: Thông báo thử 544", exact: true });
      state.patchStatus = 404;
      await button.click();
      await page.getByText("Thông báo không còn tồn tại hoặc bạn không thể truy cập. Danh sách đang được đồng bộ lại.", { exact: true }).waitFor();
      await page.getByText(saved.content, { exact: true }).waitFor({ state: "hidden" });
      if (recovery === "manual") {
        const stillMissing = page.waitForResponse((response) => response.url().includes("/api/notifications?")
          && new URL(response.url()).searchParams.get("size") === "20" && response.status() === 200);
        await page.getByRole("button", { name: "Tải lại thông báo", exact: true }).click();
        await stillMissing;
      }
      assert.equal(await button.count(), 0);
      assert.equal(state.patches.length, 1, "không tự thử lại PATCH khi mục còn bị chặn");
      state.patchStatus = 200; state.items.unshift(saved);
      if (recovery === "manual") await page.getByRole("button", { name: "Tải lại thông báo", exact: true }).click();
      else emit(saved);
      await page.getByText(saved.content, { exact: true }).waitFor();
      await waitFor(async () => !(await button.isDisabled()));
      const item = page.getByRole("listitem").filter({ hasText: saved.content });
      assert.equal(await item.getByRole("alert").count(), 0);
      await page.getByText("Thông báo không còn tồn tại hoặc bạn không thể truy cập. Danh sách đang được đồng bộ lại.", { exact: true }).waitFor({ state: "hidden" });
      assert.equal(state.patches.length, 1, "GET chỉ mở khóa, không tự đánh dấu đọc");
      await button.click();
      await page.waitForURL("**/groups/1/tasks/11");
      assert.equal(state.patches.length, 2);
      assert.ok(state.patches.every((patch) => patch.path === "/api/notifications/544/read"));
    });
  }

  await scenario("read-all xóa lỗi đọc riêng đã hồi phục, vẫn giữ lỗi đích không hợp lệ", async ({ page, state }) => {
    state.items.unshift(notification(999, { targetType: "UNKNOWN" }));
    await page.getByRole("button", { name: "Tải lại thông báo", exact: true }).click();
    await page.getByRole("button", { name: "Mở thông báo: Thông báo thử 999", exact: true }).click();
    const invalidItem = page.getByRole("listitem").filter({ hasText: "Thông báo thử 999" });
    await invalidItem.getByRole("alert").waitFor();
    state.patchStatus = 500;
    await page.getByRole("button", { name: "Mở thông báo: Thông báo thử 544", exact: true }).click();
    const failedItem = page.getByRole("listitem").filter({ hasText: "Thông báo thử 544" });
    await failedItem.getByRole("alert").waitFor();
    state.patchStatus = 200;
    await page.getByRole("button", { name: "Đánh dấu tất cả đã đọc", exact: true }).click();
    await page.getByRole("button", { name: "Thông báo, 0 chưa đọc", exact: true }).waitFor();
    await failedItem.getByText("Đã đọc", { exact: true }).waitFor();
    await failedItem.getByRole("alert").waitFor({ state: "hidden" });
    assert.equal(await failedItem.getByRole("button", { name: "Thử lại", exact: true }).count(), 0);
    assert.equal(await failedItem.getByRole("button", { name: "Mở nội dung", exact: true }).count(), 0);
    assert.match(await invalidItem.getByRole("alert").innerText(), /loại đích hoặc ID không hợp lệ/);
    assert.deepEqual(state.patches.map((patch) => patch.path), ["/api/notifications/544/read", "/api/notifications/read-all"]);
  });

  for (const firstRecovery of ["list", "count"]) {
    await scenario(`GET sau PATCH lỗi: chỉ xóa cảnh báo khi cả danh sách và count hồi phục (${firstRecovery} trước)`, async ({ page, state, emit }) => {
      state.failRefreshAfterPatch = true;
      await page.getByRole("button", { name: "Đánh dấu tất cả đã đọc", exact: true }).click();
      const savedError = page.getByText(/Đã lưu thay đổi nhưng chưa tải lại được dữ liệu/);
      await savedError.waitFor();
      if (firstRecovery === "list") state.listStatus = 200;
      else state.countStatus = 200;
      const first = notification(999, { content: "Thông báo trong khi mới hồi phục một GET" });
      state.items.unshift(first); emit(first);
      if (firstRecovery === "list") await page.getByText(first.content, { exact: true }).waitFor();
      else await page.getByRole("button", { name: "Thông báo, 1 chưa đọc", exact: true }).waitFor();
      assert.equal(await savedError.isVisible(), true, "không che lỗi của GET còn lại");
      state.listStatus = state.countStatus = 200;
      const second = notification(1000, { content: "Thông báo sau khi cả hai GET hồi phục" });
      state.items.unshift(second); emit(second);
      await page.getByText(second.content, { exact: true }).waitFor();
      await page.getByRole("button", { name: "Thông báo, 2 chưa đọc", exact: true }).waitFor();
      await savedError.waitFor({ state: "hidden" });
      assert.equal(state.patches.length, 1, "GET phục hồi không gửi lại PATCH");
      state.listStatus = 500;
      await page.getByRole("button", { name: "Chưa đọc", exact: true }).click();
      await page.getByText("Máy chủ thông báo đang gặp lỗi", { exact: true }).waitFor();
      assert.equal(await savedError.count(), 0, "lỗi tải sau này không làm sống lại cảnh báo PATCH cũ");
    });
  }

  await scenario("đổi tài khoản khi PATCH chờ: bỏ phản hồi và sự kiện phiên cũ, không tự điều hướng", async ({ page, state, context, open, emit }) => {
    state.holdPatch = true;
    await page.getByRole("button", { name: "Mở thông báo: Thông báo thử 544", exact: true }).click();
    await waitFor(() => Boolean(state.releasePatch));
    await context.addCookies([{ name: "teamsync_token", value: "fixture-B", url: FE_URL }]);
    await page.evaluate(() => window.dispatchEvent(new Event("focus")));
    await page.getByText("Tài khoản B", { exact: true }).waitFor({ state: "attached" });
    state.holdPatch = false; state.releasePatch();
    emit(notification(998, { content: "Sự kiện A đến muộn trong lúc PATCH" }));
    await page.waitForTimeout(200);
    assert.equal(new URL(page.url()).pathname, "/dashboard");
    assert.equal(await page.getByRole("dialog", { name: "Thông báo", exact: true }).count(), 0);
    await open();
    await page.getByText("Thông báo riêng tài khoản B", { exact: true }).waitFor();
    assert.equal(await page.getByText("Thông báo thử 544", { exact: true }).count(), 0);
    assert.equal(await page.getByText("Sự kiện A đến muộn trong lúc PATCH", { exact: true }).count(), 0);
    assert.equal(state.patches.length, 1);
  });

  await scenario("STOMP mới và lặp trong lúc read-all: giữ đúng một thông báo chưa đọc", async ({ page, state, emit }) => {
    state.holdPatch = true;
    state.afterReadAll = (items) => {
      const fresh = notification(997, { content: "Sự kiện STOMP mới đồng thời read-all" });
      items.unshift(fresh); emit(fresh); emit(fresh);
    };
    await page.getByRole("button", { name: "Đánh dấu tất cả đã đọc", exact: true }).click();
    await waitFor(() => Boolean(state.releasePatch));
    state.holdPatch = false; state.releasePatch();
    await page.getByText("Sự kiện STOMP mới đồng thời read-all", { exact: true }).waitFor();
    await page.getByRole("button", { name: "Thông báo, 1 chưa đọc", exact: true }).waitFor();
    assert.equal(await page.getByText("Sự kiện STOMP mới đồng thời read-all", { exact: true }).count(), 1);
    assert.equal(state.items.filter((item) => !item.isRead).length, 1);
    assert.equal(state.patches.length, 1);
  });
});
