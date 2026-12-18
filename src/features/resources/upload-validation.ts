import { fileKindOf } from "./format";

/** 50 MiB, khớp giới hạn của backend (`docs/api/resources.md`). */
export const MAX_RESOURCE_FILE_BYTES = 52_428_800;
export const MAX_RESOURCE_FILE_NAME_LENGTH = 255;
export const MAX_RESOURCE_DESCRIPTION_LENGTH = 500;

/** Gợi ý cho ô chọn tệp; việc kiểm tra thật nằm ở `validateResourceFile`. */
export const RESOURCE_FILE_ACCEPT = ".pdf,.docx,.png,.jpg,.jpeg,.fig,.zip";

/**
 * Đếm ký tự theo Unicode code point, khớp `codePointCount` của backend:
 * emoji như "😀" tính là 1, trong khi `String.length` tính là 2.
 */
export function countCodePoints(value: string): number {
  return [...value].length;
}

/**
 * Kiểm tra tệp trước khi gửi, theo thứ tự: đuôi tệp, tệp rỗng, dung lượng, độ dài tên.
 * Backend bỏ khoảng trắng hai đầu tên tệp nên ở đây cũng vậy. Hợp lệ thì trả `null`.
 */
export function validateResourceFile(file: File): string | null {
  const name = file.name.trim();
  if (fileKindOf(name) === "other") return "Chỉ hỗ trợ tệp PDF, DOCX, PNG, JPG, FIG, ZIP";
  if (file.size === 0) return "Tệp rỗng, hãy chọn tệp khác";
  if (file.size > MAX_RESOURCE_FILE_BYTES) return "Tệp vượt quá 50 MB";
  if (countCodePoints(name) > MAX_RESOURCE_FILE_NAME_LENGTH) return "Tên tệp tối đa 255 ký tự";
  return null;
}

/** Mô tả tùy chọn, tối đa 500 ký tự sau khi bỏ khoảng trắng hai đầu. Hợp lệ thì trả `null`. */
export function validateResourceDescription(description: string): string | null {
  return countCodePoints(description.trim()) > MAX_RESOURCE_DESCRIPTION_LENGTH
    ? "Mô tả tối đa 500 ký tự"
    : null;
}
