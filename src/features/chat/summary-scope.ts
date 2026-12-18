import { getVietnamDateKey } from "./format";

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

export const SUMMARY_LIMIT_OPTIONS = [20, 50, 100] as const;
export type SummaryLimit = (typeof SUMMARY_LIMIT_OPTIONS)[number];
export const DEFAULT_SUMMARY_LIMIT: SummaryLimit = 50;

export type SummaryRange = "ALL" | "TODAY" | "LAST_7_DAYS";
export const DEFAULT_SUMMARY_RANGE: SummaryRange = "ALL";

export const SUMMARY_RANGE_OPTIONS: readonly { value: SummaryRange; label: string }[] = [
  { value: "ALL", label: "Tất cả" },
  { value: "TODAY", label: "Hôm nay" },
  { value: "LAST_7_DAYS", label: "7 ngày qua" },
];

export type SummaryScope = {
  limit: SummaryLimit;
  range: SummaryRange;
};

export const DEFAULT_SUMMARY_SCOPE: SummaryScope = {
  limit: DEFAULT_SUMMARY_LIMIT,
  range: DEFAULT_SUMMARY_RANGE,
};

/**
 * Giá trị `from` gửi backend: "Hôm nay" là 00:00 hôm nay giờ Việt Nam (offset `+07:00`),
 * "7 ngày qua" là thời điểm hiện tại trừ 7 ngày, "Tất cả" không gửi. Không bao giờ gửi `to`.
 */
export function buildSummaryFrom(
  range: SummaryRange,
  now: Date = new Date(),
): string | undefined {
  if (range === "TODAY") return `${getVietnamDateKey(now)}T00:00:00+07:00`;
  if (range === "LAST_7_DAYS") return new Date(now.getTime() - SEVEN_DAYS_MS).toISOString();
  return undefined;
}

export function isSummaryLimit(value: number): value is SummaryLimit {
  return SUMMARY_LIMIT_OPTIONS.some((option) => option === value);
}

export function isSummaryRange(value: string): value is SummaryRange {
  return SUMMARY_RANGE_OPTIONS.some((option) => option.value === value);
}
