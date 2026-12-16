const VIETNAM_TIMEZONE = "Asia/Ho_Chi_Minh";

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

const hourFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: VIETNAM_TIMEZONE,
  hour: "2-digit",
  hourCycle: "h23",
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

export type ConfirmedScheduleDisplay = {
  dateText: string;
  timeText: string;
};

export type ProposedSlotDisplay = {
  weekdayLabel: string;
  dateText: string;
  periodLabel: "Buổi sáng" | "Buổi chiều" | "Buổi tối";
  timeRangeText: string;
  durationMinutes: number;
};

export type MatrixSlotHeaderDisplay = {
  shortDateText: string;
  timeRangeText: string;
};

export type SafeExternalLink = {
  href: string;
  label: string;
};

function parsePositiveIntegerId(raw: string): number | null {
  if (!/^[1-9]\d*$/.test(raw)) return null;
  const parsed = Number(raw);
  return Number.isSafeInteger(parsed) ? parsed : null;
}

/** Kiểm tra chuỗi `groupId` trên URL có phải số nguyên dương hợp lệ hay không. */
export function parseGroupId(rawGroupId: string): number | null {
  return parsePositiveIntegerId(rawGroupId);
}

/** Kiểm tra chuỗi `meetingId` trên URL có phải số nguyên dương hợp lệ hay không. */
export function parseMeetingId(rawMeetingId: string): number | null {
  return parsePositiveIntegerId(rawMeetingId);
}

/** Đổi khung giờ đề xuất UTC sang thông tin hiển thị theo giờ Việt Nam (`Asia/Ho_Chi_Minh`). */
export function formatProposedSlot(
  startTimeIso: string,
  endTimeIso: string,
): ProposedSlotDisplay | null {
  const startMs = Date.parse(startTimeIso);
  const endMs = Date.parse(endTimeIso);
  if (Number.isNaN(startMs) || Number.isNaN(endMs) || endMs <= startMs) {
    return null;
  }

  const startDate = new Date(startMs);
  const endDate = new Date(endMs);
  const startDay = dateFormatter.format(startDate);
  const endDay = dateFormatter.format(endDate);
  const startHour = Number(hourFormatter.format(startDate));
  const periodLabel =
    startHour < 12 ? "Buổi sáng" : startHour < 18 ? "Buổi chiều" : "Buổi tối";
  const weekdayKey = weekdayFormatter.format(startDate);
  const baseRange = `${timeFormatter.format(startDate)} — ${timeFormatter.format(endDate)}`;

  return {
    weekdayLabel: WEEKDAY_LABELS[weekdayKey] ?? weekdayKey,
    dateText: startDay,
    periodLabel,
    timeRangeText:
      startDay === endDay ? baseRange : `${baseRange} (${endDay})`,
    durationMinutes: Math.max(1, Math.round((endMs - startMs) / 60_000)),
  };
}

/** Đổi cặp thời điểm UTC (`Z`) sang ngày và khung giờ Việt Nam (`Asia/Ho_Chi_Minh`). */
export function formatConfirmedSchedule(
  startTimeIso: string | null,
  endTimeIso: string | null,
): ConfirmedScheduleDisplay | null {
  if (!startTimeIso || !endTimeIso) return null;

  const startDate = new Date(startTimeIso);
  const endDate = new Date(endTimeIso);
  if (
    Number.isNaN(startDate.getTime()) ||
    Number.isNaN(endDate.getTime()) ||
    endDate.getTime() <= startDate.getTime()
  ) {
    return null;
  }

  const startDay = dateFormatter.format(startDate);
  const endDay = dateFormatter.format(endDate);

  return {
    dateText: startDay === endDay ? startDay : `${startDay} - ${endDay}`,
    timeText: `${timeFormatter.format(startDate)} - ${timeFormatter.format(endDate)}`,
  };
}

/** Chỉ cho phép liên kết `http:` hoặc `https:` và rút gọn nhãn hiển thị. */
export function parseSafeExternalLink(
  rawUrl: string | null,
): SafeExternalLink | null {
  if (!rawUrl) return null;

  try {
    const url = new URL(rawUrl.trim());
    if (url.protocol !== "http:" && url.protocol !== "https:") {
      return null;
    }

    const cleanPath =
      url.pathname === "/" ? "" : url.pathname.replace(/\/+$/, "");
    return {
      href: url.toString(),
      label: `${url.host}${cleanPath}`,
    };
  } catch {
    return null;
  }
}

/** Kiểm tra khung giờ đã kết thúc tại thời điểm `nowMs` hay chưa (`endTime <= hiện tại`). */
export function isTimeSlotExpired(endTimeIso: string, nowMs: number): boolean {
  const endMs = Date.parse(endTimeIso);
  if (Number.isNaN(endMs)) return false;
  return endMs <= nowMs;
}

/** Kiểm tra dữ liệu nhập `externalLink`: cho phép rỗng, hoặc URL `http://`/`https://` hợp lệ tối đa 500 ký tự. */
export function validateExternalMeetingLink(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (trimmed === "") return null;
  if (trimmed.length > 500) {
    return "Liên kết họp trực tuyến tối đa 500 ký tự";
  }
  if (!isValidExternalMeetingUrl(trimmed)) {
    return "Liên kết họp trực tuyến phải là URL bắt đầu bằng http:// hoặc https://";
  }
  return null;
}

/** Kiểm tra URL liên kết họp trực tuyến (`http://` hoặc `https://`, có host, không khoảng trắng, tối đa 500 ký tự). */
export function isValidExternalMeetingUrl(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  if (
    trimmed === "" ||
    trimmed.length > 500 ||
    /\s/.test(trimmed) ||
    !/^https?:\/\//i.test(trimmed)
  ) {
    return false;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return false;
    }
    return Boolean(parsed.hostname) && !parsed.username && !parsed.password;
  } catch {
    return false;
  }
}

/** Ghép ngày (`YYYY-MM-DD`) và giờ (`HH:mm`) theo múi giờ Việt Nam (`+07:00`) thành ISO 8601. */
export function buildVietnamIsoDateTime(
  date: string,
  time: string,
): string | null {
  const dateMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date.trim());
  const timeMatch = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(time.trim());
  if (!dateMatch || !timeMatch) return null;

  const year = Number(dateMatch[1]);
  const month = Number(dateMatch[2]);
  const day = Number(dateMatch[3]);
  const calendarCheck = new Date(Date.UTC(year, month - 1, day));
  if (
    calendarCheck.getUTCFullYear() !== year ||
    calendarCheck.getUTCMonth() !== month - 1 ||
    calendarCheck.getUTCDate() !== day
  ) {
    return null;
  }

  const iso = `${dateMatch[1]}-${dateMatch[2]}-${dateMatch[3]}T${timeMatch[1]}:${timeMatch[2]}:00+07:00`;
  return Number.isNaN(Date.parse(iso)) ? null : iso;
}

/** Chuẩn hóa chuỗi thời điểm ISO 8601 về dạng UTC có hậu tố `Z` (tới giây). */
export function toUtcIsoSeconds(isoWithOffset: string): string {
  return new Date(isoWithOffset).toISOString().replace(/\.\d{3}Z$/, "Z");
}

/** Trả về ngày `YYYY-MM-DD` theo giờ Việt Nam (`Asia/Ho_Chi_Minh`) cộng thêm `daysAhead` ngày. */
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

/** Lấy tối đa 2 chữ cái viết tắt từ họ tên để hiển thị avatar ký tự. */
export function getUserInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0].charAt(0)}${parts[parts.length - 1].charAt(0)}`.toUpperCase();
}

function formatShortVietnamDate(date: Date): string {
  const parts = dateFormatter.formatToParts(date);
  const day = parts.find((part) => part.type === "day")?.value;
  const month = parts.find((part) => part.type === "month")?.value;
  return day && month ? `${day}/${month}` : dateFormatter.format(date);
}

/** Định dạng ngắn ngày/giờ Việt Nam cho tiêu đề cột ma trận bình chọn. */
export function formatMatrixSlotHeader(
  startTimeIso: string,
  endTimeIso: string,
): MatrixSlotHeaderDisplay | null {
  const startMs = Date.parse(startTimeIso);
  const endMs = Date.parse(endTimeIso);
  if (Number.isNaN(startMs) || Number.isNaN(endMs) || endMs <= startMs) {
    return null;
  }

  const startDate = new Date(startMs);
  const endDate = new Date(endMs);
  const startShortDay = formatShortVietnamDate(startDate);
  const endShortDay = formatShortVietnamDate(endDate);
  const isSameDay =
    dateFormatter.format(startDate) === dateFormatter.format(endDate);
  const baseRange = `${timeFormatter.format(startDate)} - ${timeFormatter.format(endDate)}`;

  return {
    shortDateText: startShortDay,
    timeRangeText: isSameDay ? baseRange : `${baseRange} (${endShortDay})`,
  };
}

/** Tính phần trăm đồng thuận an toàn, tránh chia 0 khi chưa có thành viên mời. */
export function calculateConsensusPercent(
  voteCount: number,
  totalInvited: number,
): number {
  if (totalInvited <= 0) return 0;
  return Math.min(
    100,
    Math.max(0, Math.round((voteCount / totalInvited) * 100)),
  );
}
