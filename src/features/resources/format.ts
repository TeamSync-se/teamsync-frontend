import { ApiError } from "@/lib/api-client";

const POSITIVE_INT_PATTERN = /^[1-9]\d*$/;
const KIB = 1024;
const MIB = 1024 * 1024;
const DAY_MS = 24 * 60 * 60 * 1000;

/** `detail` của backend khi nhóm không tồn tại hoặc người gọi không thuộc nhóm. */
const GROUP_NOT_FOUND_DETAIL = "Không tìm thấy nhóm";

export type FileKind = "pdf" | "word" | "image" | "design" | "archive" | "other";

const KIND_BY_EXTENSION = new Map<string, FileKind>([
  ["pdf", "pdf"],
  ["docx", "word"],
  ["png", "image"],
  ["jpg", "image"],
  ["jpeg", "image"],
  ["fig", "design"],
  ["zip", "archive"],
]);

const KIND_LABELS: Record<FileKind, string> = {
  pdf: "Tài liệu PDF",
  word: "Tài liệu Word",
  image: "Hình ảnh",
  design: "Tệp thiết kế",
  archive: "Tệp nén",
  other: "Tệp",
};

/** Ngày giờ theo giờ Việt Nam, tách từng phần để tự ghép đúng định dạng. */
const VN_PARTS_FORMATTER = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Ho_Chi_Minh",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

/** Đổi tham số đường dẫn thành id nguyên dương; sai định dạng thì trả `null`. */
export function parsePositiveIntId(raw: string): number | null {
  if (!POSITIVE_INT_PATTERN.test(raw)) return null;
  const parsed = Number(raw);
  return Number.isSafeInteger(parsed) ? parsed : null;
}

function fileExtension(fileName: string): string | null {
  const dot = fileName.lastIndexOf(".");
  if (dot <= 0 || dot === fileName.length - 1) return null;
  return fileName.slice(dot + 1).toLowerCase();
}

/** Loại tệp lấy theo đuôi của tên tệp, không phân biệt hoa thường. */
export function fileKindOf(fileName: string): FileKind {
  const extension = fileExtension(fileName);
  return (extension && KIND_BY_EXTENSION.get(extension)) || "other";
}

/** Ví dụ "Tài liệu PDF (.pdf)"; đuôi ngoài danh sách hỗ trợ hiện "Tệp". */
export function fileTypeLabel(fileName: string): string {
  const kind = fileKindOf(fileName);
  if (kind === "other") return KIND_LABELS.other;
  return `${KIND_LABELS[kind]} (.${fileExtension(fileName)})`;
}

/** Nhãn ngắn của loại tệp, ví dụ "Tài liệu PDF". */
export function fileKindLabel(fileName: string): string {
  return KIND_LABELS[fileKindOf(fileName)];
}

/**
 * Cơ số 1024: dưới 1 MB hiện KB làm tròn lên, từ 1 MB hiện MB một chữ số thập phân.
 * Tệp sát 1 MB mà làm tròn lên chạm 1024 KB thì hiện "1.0 MB" thay cho "1024 KB".
 * Tệp rỗng (chỉ gặp khi chọn tệp ở màn 4.2) hiện "0 KB".
 */
export function formatFileSize(bytes: number): string {
  if (bytes <= 0) return "0 KB";
  const kib = Math.ceil(bytes / KIB);
  if (kib < MIB / KIB) return `${kib} KB`;
  return `${(bytes / MIB).toFixed(1)} MB`;
}

type VnDateParts = {
  day: string;
  month: string;
  year: string;
  time: string;
};

function vnDateParts(date: Date): VnDateParts {
  const parts = Object.fromEntries(
    VN_PARTS_FORMATTER.formatToParts(date).map((part) => [part.type, part.value]),
  );
  return {
    day: parts.day,
    month: parts.month,
    year: parts.year,
    time: `${parts.hour}:${parts.minute}`,
  };
}

function sameVnDay(a: VnDateParts, b: VnDateParts): boolean {
  return a.day === b.day && a.month === b.month && a.year === b.year;
}

/** "Hôm nay, HH:mm", "Hôm qua, HH:mm", còn lại `dd/MM/yyyy`, theo giờ Việt Nam. */
export function formatUploadedAt(iso: string, now: Date = new Date()): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  const parts = vnDateParts(date);
  if (sameVnDay(parts, vnDateParts(now))) return `Hôm nay, ${parts.time}`;
  if (sameVnDay(parts, vnDateParts(new Date(now.getTime() - DAY_MS)))) {
    return `Hôm qua, ${parts.time}`;
  }
  return `${parts.day}/${parts.month}/${parts.year}`;
}

/** `dd/MM/yyyy lúc HH:mm` theo giờ Việt Nam. */
export function formatUploadedDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  const parts = vnDateParts(date);
  return `${parts.day}/${parts.month}/${parts.year} lúc ${parts.time}`;
}

/** `404` "Không tìm thấy nhóm": nhóm không còn hoặc người gọi vừa bị loại khỏi nhóm. */
export function isGroupNotFoundError(error: unknown): boolean {
  return (
    error instanceof ApiError &&
    error.status === 404 &&
    error.message === GROUP_NOT_FOUND_DETAIL
  );
}

/** `404` khác "Không tìm thấy nhóm" (tài nguyên không có hoặc thuộc nhóm khác), hoặc `400`. */
export function isResourceNotFoundError(error: unknown): boolean {
  return (
    error instanceof ApiError &&
    (error.status === 400 ||
      (error.status === 404 && error.message !== GROUP_NOT_FOUND_DETAIL))
  );
}
