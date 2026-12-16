"use client";

import { Download, LoaderCircle } from "lucide-react";
import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { errorMessage } from "@/lib/form-errors";
import { formatFileSize } from "../format";
import { useDownloadResource } from "../hooks";
import type { Resource } from "../types";

type ResourceDownloadButtonProps = {
  groupId: number;
  resource: Resource;
  /** `icon`: nút nhỏ trong danh sách 4.1; `full`: nút "Tải xuống (kích thước)" ở màn 4.3. */
  variant: "icon" | "full";
  /** Nhận thông báo lỗi tiếng Việt, hoặc `null` khi bắt đầu một lần tải mới. */
  onError: (message: string | null) => void;
};

/** Mỗi lần bấm xin một URL mới; đang xin URL thì khóa nút của tài nguyên này. */
export function ResourceDownloadButton({
  groupId,
  resource,
  variant,
  onError,
}: ResourceDownloadButtonProps) {
  const download = useDownloadResource(groupId);
  const busy = download.isPending;
  // `isPending` cập nhật sau một nhịp (TanStack báo qua `setTimeout(0)`), nên bấm đúp vẫn lọt
  // qua `disabled`; ref đổi ngay trong lần bấm đầu để chặn lần gọi trùng.
  const pendingRef = useRef(false);

  function handleClick() {
    if (pendingRef.current) return;
    pendingRef.current = true;
    onError(null);
    download.mutate(resource.id, {
      onError: (error) => onError(errorMessage(error)),
      onSettled: () => {
        pendingRef.current = false;
      },
    });
  }

  const icon = busy ? (
    <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
  ) : (
    <Download className="size-4" aria-hidden="true" />
  );

  if (variant === "full") {
    return (
      <Button onClick={handleClick} disabled={busy} aria-busy={busy || undefined}>
        {icon}
        {busy
          ? "Đang chuẩn bị tải xuống..."
          : `Tải xuống (${formatFileSize(resource.sizeBytes)})`}
      </Button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={busy}
      aria-busy={busy || undefined}
      aria-label={
        busy
          ? `Đang chuẩn bị tải ${resource.fileName}`
          : `Tải xuống ${resource.fileName}`
      }
      title={busy ? "Đang chuẩn bị tải xuống" : "Tải xuống"}
      className="inline-flex size-8 items-center justify-center rounded-md text-secondary-text transition-colors hover:bg-background hover:text-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container/30 disabled:cursor-not-allowed disabled:opacity-50"
    >
      {icon}
    </button>
  );
}
