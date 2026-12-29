import assert from "node:assert/strict";
import { test } from "node:test";
import { loadSource } from "./support/load-ts.mjs";

const { splitByKeyword } = loadSource("src/features/chat/highlight.ts");
const { chatMessagesKey, messageSearchKey, flattenSearchResults } = loadSource(
  "src/features/chat/hooks.ts",
  { "./api": {} },
);

const msg = (id, content = `Tin ${id}`) => ({
  id,
  groupId: 1,
  content,
  sender: { id: 2, fullName: "Thành viên" },
  createdAt: "2026-12-16T08:00:00Z",
});

const toPlain = (value) => JSON.parse(JSON.stringify(value));

test("splitByKeyword không phân biệt hoa thường và khớp tiếng Việt có dấu", () => {
  const parts = toPlain(splitByKeyword("Họp nhóm HÒA bình lúc 9h", "hòa"));
  assert.deepEqual(parts, [
    { text: "Họp nhóm ", isMatch: false },
    { text: "HÒA", isMatch: true },
    { text: " bình lúc 9h", isMatch: false },
  ]);
  assert.equal(parts.map((p) => p.text).join(""), "Họp nhóm HÒA bình lúc 9h");
});

test("splitByKeyword giữ nguyên văn với ký tự đặc biệt %, _, \\, (, *, <b>", () => {
  const text = "Giảm 50% _ \\ (nháp) * quan trọng <b>in đậm</b>";
  for (const keyword of ["%", "_", "\\", "(", "*", "<b>"]) {
    const parts = splitByKeyword(text, keyword);
    assert.equal(parts.map((p) => p.text).join(""), text);
    assert.ok(parts.some((p) => p.isMatch && p.text === keyword));
  }
});

test("splitByKeyword xử lý xuống dòng và khớp nhiều chỗ", () => {
  const text = "Dòng 1: báo cáo\nDòng 2: BÁO CÁO cuối ngày";
  const parts = toPlain(splitByKeyword(text, "báo cáo"));
  assert.deepEqual(parts, [
    { text: "Dòng 1: ", isMatch: false },
    { text: "báo cáo", isMatch: true },
    { text: "\nDòng 2: ", isMatch: false },
    { text: "BÁO CÁO", isMatch: true },
    { text: " cuối ngày", isMatch: false },
  ]);
  assert.equal(parts.map((p) => p.text).join(""), text);
});

test("splitByKeyword với từ khóa rỗng trả về một phần không khớp", () => {
  assert.deepEqual(toPlain(splitByKeyword("Xin chào", "")), [
    { text: "Xin chào", isMatch: false },
  ]);
});

test("messageSearchKey không có tiền tố chatMessagesKey", () => {
  const chatKey = chatMessagesKey("42");
  const searchKey = messageSearchKey("42", "họp");
  const startsWithChatKey = chatKey.every((segment, index) => searchKey[index] === segment);
  assert.equal(startsWithChatKey, false);
});

test("flattenSearchResults giữ thứ tự mới nhất trước và bỏ trùng theo id", () => {
  const pages = [
    { items: [msg(10), msg(9), msg(8)], page: 0, size: 3, totalItems: 5, totalPages: 2 },
    { items: [msg(8), msg(7), msg(6)], page: 1, size: 3, totalItems: 5, totalPages: 2 },
  ];
  const flattened = flattenSearchResults(pages);
  assert.deepEqual(
    toPlain(flattened.map((item) => item.id)),
    [10, 9, 8, 7, 6],
  );
});
