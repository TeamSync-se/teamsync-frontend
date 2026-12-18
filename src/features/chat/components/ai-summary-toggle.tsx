"use client";

import { Sparkles } from "lucide-react";

type AiSummaryToggleProps = {
  isOpen: boolean;
  hasResult: boolean;
  /** `id` của khung tóm tắt, cho `aria-controls`. */
  panelId: string;
  onOpen: () => void;
};

/**
 * Nút mở khung tóm tắt ở đầu màn nhắn tin hoặc đầu khung thread. Khung đang mở thì bấm
 * lại không đóng, để không lỡ tay làm mất bản tóm tắt; đóng bằng nút trong khung.
 */
export function AiSummaryToggle({ isOpen, hasResult, panelId, onOpen }: AiSummaryToggleProps) {
  const isDone = isOpen && hasResult;

  return (
    <button
      type="button"
      onClick={onOpen}
      aria-expanded={isOpen}
      aria-controls={isOpen ? panelId : undefined}
      className={`inline-flex h-9 shrink-0 items-center gap-2 rounded-md border px-3 text-label-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container/30 ${
        isOpen
          ? "border-primary-fixed-dim bg-primary-subtle text-primary-container"
          : "border-border bg-surface text-primary-text hover:bg-background"
      }`}
    >
      <Sparkles className="size-4" aria-hidden="true" />
      {isDone ? "Đã tóm tắt" : "AI tóm tắt trao đổi"}
    </button>
  );
}
