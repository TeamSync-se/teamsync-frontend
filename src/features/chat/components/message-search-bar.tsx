"use client";

import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";

type MessageSearchBarProps = {
  value: string;
  onChange: (value: string) => void;
  onClose: () => void;
};

export function MessageSearchBar({
  value,
  onChange,
  onClose,
}: MessageSearchBarProps) {
  return (
    <div className="flex items-center gap-2 border-b border-border bg-background px-4 py-2.5 md:px-5">
      <div className="min-w-0 flex-1">
        <Input
          type="text"
          autoFocus
          maxLength={200}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Escape" && !event.nativeEvent.isComposing) {
              event.preventDefault();
              onClose();
            }
          }}
          aria-label="Tìm tin nhắn"
          placeholder="Tìm theo nội dung tin nhắn..."
          leading={<Search className="size-4" />}
        />
      </div>
      <button
        type="button"
        onClick={onClose}
        aria-label="Đóng tìm kiếm"
        className="flex size-9 shrink-0 items-center justify-center rounded-md border border-border bg-surface text-secondary-text transition-colors hover:bg-background hover:text-primary-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container/30"
      >
        <X className="size-4" aria-hidden="true" />
      </button>
    </div>
  );
}
