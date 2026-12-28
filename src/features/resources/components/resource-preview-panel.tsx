"use client";

import { useQueryClient } from "@tanstack/react-query";
import Image from "next/image";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/lib/api-client";
import { errorMessage } from "@/lib/form-errors";
import { resourceKeys, useResourcePreviewUrl } from "../hooks";
import type { PreviewKind } from "../preview";
import type { Resource } from "../types";
import { ResourceDownloadButton } from "./resource-download-button";

type ResourcePreviewPanelProps = {
  id: string;
  groupId: number;
  resource: Resource;
  kind: PreviewKind;
};

/** Khung xem trước ảnh hoặc PDF ngay dưới thẻ thông tin ở màn hình 4.3. */
export function ResourcePreviewPanel({
  id,
  groupId,
  resource,
  kind,
}: ResourcePreviewPanelProps) {
  const queryClient = useQueryClient();
  const previewQuery = useResourcePreviewUrl(groupId, resource.id);
  const { data, error, isPending, isFetching, isError, refetch } = previewQuery;

  const [downloadError, setDownloadError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [loadedAttempt, setLoadedAttempt] = useState<number | null>(null);
  const [failedAttempt, setFailedAttempt] = useState<number | null>(null);

  useEffect(() => {
    if (error instanceof ApiError && error.status === 404) {
      void queryClient.invalidateQueries({
        queryKey: resourceKeys.detail(groupId, resource.id),
      });
    }
  }, [error, groupId, queryClient, resource.id]);

  const isLoadingUrl = isPending || isFetching;
  const isImageLoaded = loadedAttempt === attempt;
  const isImageError = failedAttempt === attempt;
  const canRetryUrl = !(error instanceof ApiError && error.code === "PREVIEW_NOT_SUPPORTED");

  function handleRetryImage() {
    setAttempt((prev) => prev + 1);
    void refetch();
  }

  return (
    <section
      id={id}
      aria-label="Xem trước tệp"
      className="overflow-hidden rounded-lg border border-border bg-surface"
    >
      <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
        <h2
          className="min-w-0 truncate text-body-md font-semibold text-primary-text"
          title={resource.fileName}
        >
          {resource.fileName}
        </h2>
        <div className="shrink-0">
          <ResourceDownloadButton
            groupId={groupId}
            resource={resource}
            variant="icon"
            onError={setDownloadError}
          />
        </div>
      </div>

      {downloadError && (
        <p
          role="alert"
          className="border-b border-border bg-error-container px-4 py-3 text-body-md text-on-error-container"
        >
          {downloadError}
        </p>
      )}

      <div className="relative h-[70vh] min-h-[360px] bg-surface-container-low">
        {isLoadingUrl ? (
          <PreviewLoadingState />
        ) : isError || !data ? (
          <PreviewErrorState
            message={errorMessage(error)}
            onRetry={canRetryUrl ? () => void refetch() : undefined}
          />
        ) : kind === "pdf" ? (
          <iframe
            src={data.url}
            title={`Xem trước ${resource.fileName}`}
            referrerPolicy="no-referrer"
            className="size-full border-0"
          />
        ) : isImageError ? (
          <PreviewErrorState
            message="Không tải được ảnh. Tệp có thể bị hỏng hoặc đường dẫn đã hết hạn."
            onRetry={handleRetryImage}
          />
        ) : (
          <>
            {!isImageLoaded && <PreviewLoadingState />}
            <Image
              key={`${data.url}-${attempt}`}
              src={data.url}
              alt={`Xem trước ${resource.fileName}`}
              fill
              unoptimized
              referrerPolicy="no-referrer"
              className={isImageLoaded ? "object-contain" : "object-contain opacity-0"}
              onLoad={() => setLoadedAttempt(attempt)}
              onError={() => setFailedAttempt(attempt)}
            />
          </>
        )}
      </div>
    </section>
  );
}

function PreviewLoadingState() {
  return (
    <div
      role="status"
      aria-label="Đang tải bản xem trước"
      className="absolute inset-0 animate-pulse bg-surface-container"
    />
  );
}

function PreviewErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div className="flex size-full flex-col items-center justify-center gap-3 p-6 text-center">
      <p role="alert" className="text-body-md text-error">
        {message}
      </p>
      {onRetry && (
        <Button variant="secondary" onClick={onRetry}>
          Thử lại
        </Button>
      )}
    </div>
  );
}
