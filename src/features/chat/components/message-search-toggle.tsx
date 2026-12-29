import { Search } from "lucide-react";
import type { Ref } from "react";

type MessageSearchToggleProps = {
  ref: Ref<HTMLButtonElement>;
  isOpen: boolean;
  onToggle: () => void;
};

/** Nút mở và đóng tìm kiếm ở đầu màn nhắn tin, cùng kiểu với `AiSummaryToggle`. */
export function MessageSearchToggle({ ref, isOpen, onToggle }: MessageSearchToggleProps) {
  return (
    <button
      ref={ref}
      type="button"
      onClick={onToggle}
      aria-expanded={isOpen}
      className={`inline-flex h-9 shrink-0 items-center gap-2 rounded-md border px-3 text-label-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container/30 ${
        isOpen
          ? "border-primary-fixed-dim bg-primary-subtle text-primary-container"
          : "border-border bg-surface text-primary-text hover:bg-background"
      }`}
    >
      <Search className="size-4" aria-hidden="true" />
      Tìm tin nhắn
    </button>
  );
}
