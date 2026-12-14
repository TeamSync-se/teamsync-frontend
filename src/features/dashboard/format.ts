import type {
  DashboardMeetingStatus,
  DashboardTaskStatus,
  ParsedGroupParam,
} from "@/features/dashboard/types";

const VIETNAM_TIMEZONE = "Asia/Ho_Chi_Minh";
const DATE_ONLY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const POSITIVE_INT_PATTERN = /^[1-9]\d*$/;
const MS_PER_DAY = 86_400_000;

const vietnamCalendarFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: VIETNAM_TIMEZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const dateFormatter = new Intl.DateTimeFormat("vi-VN", {
  timeZone: VIETNAM_TIMEZONE,
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});

const timeFormatter = new Intl.DateTimeFormat("vi-VN", {
  timeZone: VIETNAM_TIMEZONE,
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

const weekdayFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: VIETNAM_TIMEZONE,
  weekday: "short",
});

const WEEKDAY_LABELS: Record<string, string> = {
  Sun: "Chủ Nhật",
  Mon: "Thứ Hai",
  Tue: "Thứ Ba",
  Wed: "Thứ Tư",
  Thu: "Thứ Năm",
  Fri: "Thứ Sáu",
  Sat: "Thứ Bảy",
};

export const TASK_STATUS_LABELS: Record<DashboardTaskStatus, string> = {
  TODO: "Cần làm",
  IN_PROGRESS: "Đang thực hiện",
  DONE: "Hoàn thành",
};

export const MEETING_STATUS_LABELS: Record<DashboardMeetingStatus, string> = {
  VOTING: "Đang bình chọn",
  CONFIRMED: "Đã chốt lịch",
};

export type DeadlineInfo = {
  label: string;
  isUrgent: boolean;
  tone: "error" | "info" | "neutral";
};

/** Kiểm tra và chuyển đổi tham số `group` trên query URL. */
export function parseGroupQueryParam(rawGroup?: string): ParsedGroupParam {
  if (rawGroup === undefined) return { kind: "all" };
  const trimmed = rawGroup.trim();
  if (trimmed === "") return { kind: "all" };
  if (!POSITIVE_INT_PATTERN.test(trimmed)) return { kind: "invalid" };

  const parsed = Number(trimmed);
  if (!Number.isSafeInteger(parsed) || parsed <= 0) {
    return { kind: "invalid" };
  }
  return { kind: "valid", groupId: parsed };
}

function parseYmdUtcMs(ymd: string): number | null {
  const match = DATE_ONLY_PATTERN.exec(ymd);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const utcMs = Date.UTC(year, month - 1, day);
  const check = new Date(utcMs);
  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() !== month - 1 ||
    check.getUTCDate() !== day
  ) {
    return null;
  }
  return utcMs;
}

/** Trả về ngày `yyyy-MM-dd` theo múi giờ Việt Nam (`Asia/Ho_Chi_Minh`) cộng thêm `daysAhead` ngày. */
export function getVietnamDateOffset(daysAhead = 0): string {
  const todayParts = vietnamCalendarFormatter.format(new Date()).split("-");
  const year = Number(todayParts[0]);
  const month = Number(todayParts[1]);
  const day = Number(todayParts[2]);
  const shifted = new Date(Date.UTC(year, month - 1, day + daysAhead));
  const y = String(shifted.getUTCFullYear()).padStart(4, "0");
  const m = String(shifted.getUTCMonth() + 1).padStart(2, "0");
  const d = String(shifted.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** Tạo chuỗi ISO 8601 UTC (`Z`) từ ngày `yyyy-MM-dd` và giờ/phút Việt Nam (`+07:00`). */
export function buildVietnamUtcIso(
  dateYmd: string,
  hour: number,
  minute: number,
): string {
  const hh = String(hour).padStart(2, "0");
  const mm = String(minute).padStart(2, "0");
  const isoWithOffset = `${dateYmd}T${hh}:${mm}:00+07:00`;
  return new Date(isoWithOffset).toISOString().replace(/\.\d{3}Z$/, "Z");
}

/** Hiển thị ngày `yyyy-MM-dd` sang `dd/MM/yyyy` không qua `Date` UTC để tránh lệch ngày. */
export function formatDueDate(dueDate: string): string {
  const match = DATE_ONLY_PATTERN.exec(dueDate);
  if (!match) return dueDate;
  return `${match[3]}/${match[2]}/${match[1]}`;
}

/** Tính nhãn và mức độ ưu tiên của hạn chót so với ngày hiện tại Việt Nam. */
export function formatDeadlineInfo(
  dueDate: string,
  todayYmd: string,
): DeadlineInfo {
  const formatted = formatDueDate(dueDate);
  const dueMs = parseYmdUtcMs(dueDate);
  const todayMs = parseYmdUtcMs(todayYmd);

  if (dueMs === null || todayMs === null) {
    return { label: formatted, isUrgent: false, tone: "neutral" };
  }

  const diffDays = Math.round((dueMs - todayMs) / MS_PER_DAY);
  if (diffDays < 0) {
    return {
      label: `Quá hạn, ${formatted}`,
      isUrgent: true,
      tone: "error",
    };
  }
  if (diffDays === 0) {
    return {
      label: `Hôm nay, ${formatted}`,
      isUrgent: true,
      tone: "error",
    };
  }
  if (diffDays === 1) {
    return {
      label: `Ngày mai, ${formatted}`,
      isUrgent: false,
      tone: "info",
    };
  }
  if (diffDays <= 7) {
    return {
      label: `Còn ${diffDays} ngày · ${formatted}`,
      isUrgent: false,
      tone: "neutral",
    };
  }
  return { label: formatted, isUrgent: false, tone: "neutral" };
}

/** Đổi cặp thời điểm UTC (`Z`) của cuộc họp sang nhãn ngày/giờ Việt Nam. */
export function formatMeetingSchedule(
  startIso: string | null,
  endIso: string | null,
  todayYmd: string,
): string | null {
  if (!startIso || !endIso) return null;

  const startMs = Date.parse(startIso);
  const endMs = Date.parse(endIso);
  if (Number.isNaN(startMs) || Number.isNaN(endMs) || endMs <= startMs) {
    return null;
  }

  const startDate = new Date(startMs);
  const endDate = new Date(endMs);
  const startYmd = vietnamCalendarFormatter.format(startDate);
  const endYmd = vietnamCalendarFormatter.format(endDate);
  const baseRange = `${timeFormatter.format(startDate)} – ${timeFormatter.format(endDate)}`;
  const timeText =
    startYmd === endYmd
      ? baseRange
      : `${baseRange} (${dateFormatter.format(endDate)})`;

  const startUtcMs = parseYmdUtcMs(startYmd);
  const todayUtcMs = parseYmdUtcMs(todayYmd);
  if (startUtcMs !== null && todayUtcMs !== null) {
    const diffDays = Math.round((startUtcMs - todayUtcMs) / MS_PER_DAY);
    if (diffDays === 0) {
      return `Hôm nay, ${timeText}`;
    }
    if (diffDays === 1) {
      return `Ngày mai, ${timeText}`;
    }
  }

  const weekdayKey = weekdayFormatter.format(startDate);
  const weekdayLabel = WEEKDAY_LABELS[weekdayKey] ?? weekdayKey;
  return `${weekdayLabel}, ${dateFormatter.format(startDate)} · ${timeText}`;
}

/** Chỉ cho phép liên kết ngoài `http:` hoặc `https:`, an toàn để mở ở tab mới. */
export function parseSafeExternalLink(rawUrl: string | null): string | null {
  if (!rawUrl) return null;
  const trimmed = rawUrl.trim();
  if (trimmed === "" || /\s/.test(trimmed)) return null;

  try {
    const url = new URL(trimmed);
    if (url.protocol !== "http:" && url.protocol !== "https:") {
      return null;
    }
    if (!url.hostname || url.username || url.password) {
      return null;
    }
    return url.toString();
  } catch {
    return null;
  }
}

/** Khớp từ khóa tìm nhanh không phân biệt hoa thường theo tiếng Việt. */
export function matchesKeyword(
  keyword: string,
  ...values: Array<string | null | undefined>
): boolean {
  const normalizedQuery = keyword.trim().toLocaleLowerCase("vi");
  if (normalizedQuery === "") return true;

  return values.some(
    (value) =>
      typeof value === "string" &&
      value.toLocaleLowerCase("vi").includes(normalizedQuery),
  );
}
