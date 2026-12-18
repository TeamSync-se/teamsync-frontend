"use client";

import { useId, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import {
  SUMMARY_LIMIT_OPTIONS,
  SUMMARY_RANGE_OPTIONS,
  isSummaryLimit,
  isSummaryRange,
  type SummaryScope,
} from "@/features/chat/summary-scope";

const SELECT_CLASSES =
  "h-10 w-full rounded-md border border-border bg-surface px-3 text-body-md text-primary-text focus:border-primary-container focus:outline-none focus:ring-2 focus:ring-primary-container/30 disabled:cursor-not-allowed disabled:bg-background disabled:text-secondary-text";

type AiSummaryScopeFormProps = {
  scope: SummaryScope;
  isSummarizing: boolean;
  onScopeChange: (scope: SummaryScope) => void;
  onSubmit: () => void;
};

/** Chọn phạm vi trước khi tóm tắt (UC09 bước 1); chỉ gọi API khi bấm "Tóm tắt". */
export function AiSummaryScopeForm({
  scope,
  isSummarizing,
  onScopeChange,
  onSubmit,
}: AiSummaryScopeFormProps) {
  const limitId = useId();
  const rangeId = useId();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmit();
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-1">
          <label htmlFor={limitId} className="text-label-sm text-secondary-text">
            Số tin nhắn gần nhất
          </label>
          <select
            id={limitId}
            value={scope.limit}
            disabled={isSummarizing}
            onChange={(e) => {
              const value = Number(e.target.value);
              if (isSummaryLimit(value)) onScopeChange({ ...scope, limit: value });
            }}
            className={SELECT_CLASSES}
          >
            {SUMMARY_LIMIT_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option} tin nhắn
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor={rangeId} className="text-label-sm text-secondary-text">
            Thời gian
          </label>
          <select
            id={rangeId}
            value={scope.range}
            disabled={isSummarizing}
            onChange={(e) => {
              const value = e.target.value;
              if (isSummaryRange(value)) onScopeChange({ ...scope, range: value });
            }}
            className={SELECT_CLASSES}
          >
            {SUMMARY_RANGE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <Button type="submit" disabled={isSummarizing} aria-busy={isSummarizing || undefined}>
        {isSummarizing ? "Đang tóm tắt..." : "Tóm tắt"}
      </Button>
    </form>
  );
}
