import assert from "node:assert/strict";
import { test } from "node:test";
import { loadSource } from "./support/load-ts.mjs";

const { previewKindOf } = loadSource("src/features/resources/preview.ts", {
  react: {},
});

const { resourceKeys, resourcePreviewKey } = loadSource("src/features/resources/hooks.ts", {
  "@tanstack/react-query": {},
  react: {},
  "@/lib/api-client": {},
  "./api": {},
});

test("previewKindOf chỉ hỗ trợ PNG, JPEG và PDF", () => {
  assert.equal(previewKindOf("image/png"), "image");
  assert.equal(previewKindOf("image/jpeg"), "image");
  assert.equal(previewKindOf("application/pdf"), "pdf");

  assert.equal(
    previewKindOf("application/vnd.openxmlformats-officedocument.wordprocessingml.document"),
    null,
  );
  assert.equal(previewKindOf("application/zip"), null);
  assert.equal(previewKindOf("image/svg+xml"), null);
  assert.equal(previewKindOf("image/gif"), null);
  assert.equal(previewKindOf(""), null);
});

test("resourcePreviewKey không có tiền tố resourceKeys.all và resourceKeys.detail", () => {
  const previewKey = resourcePreviewKey(10, 42);
  const allKey = resourceKeys.all(10);
  const detailKey = resourceKeys.detail(10, 42);

  assert.deepEqual([...previewKey], ["groups", 10, "resource-preview-url", 42]);

  const hasPrefix = (key, prefix) =>
    prefix.length <= key.length && prefix.every((part, index) => key[index] === part);

  assert.equal(hasPrefix(previewKey, allKey), false);
  assert.equal(hasPrefix(previewKey, detailKey), false);
});
