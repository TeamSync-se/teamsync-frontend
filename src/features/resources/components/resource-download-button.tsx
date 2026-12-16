"use client";

import { Download, LoaderCircle } from "lucide-react";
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

/**
 * Mỗi lần bấm xin một URL mới; đang xin URL thì khóa mọi nút tải xuống của tài nguyên này,
 * kể cả nút ở bố cục đang bị ẩn (bảng và thẻ cùng có mặt, chỉ ẩn bằng CSS).
 */
export function ResourceDownloadButton({
  groupId,
  resource,
  variant,
  onError,
}: ResourceDownloadButtonProps) {
  const download = useDownloadResource(groupId, resource.id);
  const busy = download.isDownloading;

  function handleClick() {
    // `disabled` theo `busy` đổi chậm một nhịp, nên kiểm tra lại trong cache trước khi gọi.
    if (download.isDownloadInFlight()) return;
    onError(null);
    download.mutate(undefined, {
      onError: (error) => onError(errorMessage(error)),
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
