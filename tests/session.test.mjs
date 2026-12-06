import assert from "node:assert/strict";
import { test } from "node:test";
import { safeNextPath } from "../src/lib/session.ts";

test("giữ đường dẫn nội bộ, query và hash sau khi chuẩn hóa", () => {
  globalThis.window = { location: { origin: "https://teamsync.example" } };
  for (const [input, expected] of [
    ["/groups/123?tab=members#list", "/groups/123?tab=members#list"],
    ["/groups/../dashboard", "/dashboard"],
    ["/", "/"],
    ["/gro\tups?search=nh%C3%B3m#list", "/groups?search=nh%C3%B3m#list"],
  ]) {
    assert.equal(safeNextPath(input), expected);
  }
});

test("chặn URL ngoài và các biến thể vượt kiểm tra next", () => {
  globalThis.window = { location: { origin: "https://teamsync.example" } };
  const inputs = [
    null, "", "groups", "https://evil.com", "javascript:alert(1)",
    "//evil.com", "/\\evil.com", "/\t/evil.com", "/\n/evil.com",
    "/\r/evil.com", "/\t\\evil.com", "//teamsync.example.evil.com",
    "//teamsync.example@evil.com", "//[invalid", "/a/..//evil.com",
    "/%2e%2e//evil.com",
  ];
  for (const input of inputs) {
    assert.equal(safeNextPath(input), "/dashboard", JSON.stringify(input));
  }
});
