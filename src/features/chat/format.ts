const VIETNAM_TIME_ZONE = "Asia/Ho_Chi_Minh";
const ONE_DAY_MS = 24 * 60 * 60 * 1000;

const timeFormatter = new Intl.DateTimeFormat("vi-VN", {
  timeZone: VIETNAM_TIME_ZONE,
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

const dateKeyFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: VIETNAM_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** Giờ gửi tin nhắn dạng HH:mm theo múi giờ Việt Nam. */
export function formatMessageTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return timeFormatter.format(date);
}

/** Thời điểm dạng `HH:mm dd/MM/yyyy` theo giờ Việt Nam, dùng cho phạm vi bản tóm tắt. */
export function formatSummaryTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const [year, month, day] = dateKeyFormatter.format(date).split("-");
  return `${timeFormatter.format(date)} ${day}/${month}/${year}`;
}

/** Khóa ngày YYYY-MM-DD theo múi giờ Asia/Ho_Chi_Minh để gom nhóm theo ngày. */
export function getVietnamDateKey(isoOrDate: string | Date): string {
  const date = typeof isoOrDate === "string" ? new Date(isoOrDate) : isoOrDate;
  if (Number.isNaN(date.getTime())) return "";
  return dateKeyFormatter.format(date);
}

/** Nhãn dải ngăn ngày: "Hôm nay", "Hôm qua" hoặc dd/MM/yyyy theo giờ Việt Nam. */
export function formatDateSeparator(dateKey: string, now: Date = new Date()): string {
  if (!dateKey) return "";
  const todayKey = getVietnamDateKey(now);
  if (dateKey === todayKey) return "Hôm nay";

  const yesterdayKey = getVietnamDateKey(new Date(now.getTime() - ONE_DAY_MS));
  if (dateKey === yesterdayKey) return "Hôm qua";

  const [year, month, day] = dateKey.split("-");
  if (!year || !month || !day) return dateKey;
  return `${day}/${month}/${year}`;
}
