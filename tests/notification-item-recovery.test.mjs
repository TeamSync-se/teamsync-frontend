import assert from "node:assert/strict";
import { test } from "node:test";
import { QueryClient } from "@tanstack/react-query";
import { loadSource } from "./support/load-ts.mjs";

const queries = loadSource("src/features/notifications/queries.ts");
const { NotificationItemRecovery } = loadSource("src/features/notifications/item-recovery.ts", {
  "@/features/notifications/queries": queries,
});
const item = (isRead = false) => ({ id: 544, groupId: 1, targetType: "TASK", targetId: 11,
  type: "TASK_ASSIGNED", content: "Thông báo thử", isRead, readAt: isRead ? "2026-12-19T01:00:00Z" : null,
  createdAt: "2026-12-19T00:00:00Z" });
const page = (...items) => ({ items, page: 0, size: 20, totalItems: items.length, totalPages: items.length ? 1 : 0 });
function setup(t) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity } } });
  const tracker = new NotificationItemRecovery();
  const recovered = [];
  const unsubscribe = client.getQueryCache().subscribe((event) => recovered.push(...tracker.observe(event)));
  t.after(() => { unsubscribe(); client.clear(); });
  const fetchList = (queryFn, queryKey = queries.notificationKeys.list("all", 0)) => client.fetchQuery({ queryKey, queryFn });
  return { client, tracker, recovered, fetchList };
}

test("404: GET mới xác nhận lại ID thì gỡ khóa, không phụ thuộc isRead", async (t) => {
  const { tracker, recovered, fetchList } = setup(t);
  tracker.record(544, "unavailable");
  await fetchList(async () => page(item()));
  assert.deepEqual(recovered, [544]);
});

test("GET bắt đầu trước 404 trả muộn không được mở khóa", async (t) => {
  const { tracker, recovered, fetchList } = setup(t);
  let release;
  const pending = fetchList(() => new Promise((resolve) => { release = resolve; }));
  tracker.record(544, "unavailable");
  release(page(item())); await pending;
  assert.deepEqual(recovered, []);
  await fetchList(async () => page(item()));
  assert.deepEqual(recovered, [544]);
});

test("ghi cache thủ công không xác nhận quyền; GET thật sau đó mới hồi phục", async (t) => {
  const { client, tracker, recovered, fetchList } = setup(t);
  tracker.record(544, "unavailable");
  client.setQueryData(queries.notificationKeys.list("all", 0), page(item()));
  assert.deepEqual(recovered, []);
  let release;
  const pending = fetchList(() => new Promise((resolve) => { release = resolve; }));
  client.setQueryData(queries.notificationKeys.list("all", 0), page(item(true)));
  assert.deepEqual(recovered, []);
  release(page(item())); await pending;
  assert.deepEqual(recovered, [544]);
});

test("lỗi đọc riêng chỉ hồi phục khi GET mới xác nhận isRead=true", async (t) => {
  const { tracker, recovered, fetchList } = setup(t);
  tracker.record(544, "read");
  await fetchList(async () => page(item()));
  assert.deepEqual(recovered, []);
  await fetchList(async () => page(item(true)));
  assert.deepEqual(recovered, [544]);
});

test("GET lỗi hoặc không có ID không mở khóa mục bị chặn", async (t) => {
  const { tracker, recovered, fetchList } = setup(t);
  tracker.record(544, "unavailable");
  await assert.rejects(fetchList(async () => { throw new Error("Lỗi mạng"); }));
  await fetchList(async () => page());
  assert.deepEqual(recovered, []);
  await fetchList(async () => page(item()));
  assert.deepEqual(recovered, [544]);
});

test("số đếm và dữ liệu feature khác không được dùng để xóa lỗi của mục", async (t) => {
  const { tracker, recovered, fetchList } = setup(t);
  tracker.record(544, "unavailable");
  await fetchList(async () => page(item()), queries.notificationKeys.unread);
  await fetchList(async () => page(item()), ["groups", "1"]);
  assert.deepEqual(recovered, []);
});

test("lỗi mới không liên quan đến đánh dấu đọc không bị GET đang chờ xóa nhầm", async (t) => {
  const { tracker, recovered, fetchList } = setup(t);
  tracker.record(544, "read");
  let release;
  const pending = fetchList(() => new Promise((resolve) => { release = resolve; }));
  tracker.clear(544);
  release(page(item(true))); await pending;
  assert.deepEqual(recovered, []);
});
