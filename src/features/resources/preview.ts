"use client";

import { useSyncExternalStore } from "react";

export type PreviewKind = "image" | "pdf";

const COARSE_POINTER_QUERY = "(pointer: coarse)";

/** Chỉ hỗ trợ xem trước ảnh PNG/JPEG và PDF theo `contentType`. */
export function previewKindOf(contentType: string): PreviewKind | null {
  if (contentType === "image/png" || contentType === "image/jpeg") return "image";
  if (contentType === "application/pdf") return "pdf";
  return null;
}

function subscribeCoarsePointer(onStoreChange: () => void): () => void {
  const media = window.matchMedia(COARSE_POINTER_QUERY);
  media.addEventListener("change", onStoreChange);
  return () => {
    media.removeEventListener("change", onStoreChange);
  };
}

function getCanPreviewPdfSnapshot(): boolean {
  return (
    navigator.pdfViewerEnabled !== false &&
    !window.matchMedia(COARSE_POINTER_QUERY).matches
  );
}

function getCanPreviewPdfServerSnapshot(): boolean {
  return false;
}

/**
 * PDF chỉ xem trước được trên thiết bị không phải cảm ứng thô (`pointer: coarse`)
 * và trình duyệt có hỗ trợ trình xem PDF tích hợp.
 */
export function useCanPreviewPdf(): boolean {
  return useSyncExternalStore(
    subscribeCoarsePointer,
    getCanPreviewPdfSnapshot,
    getCanPreviewPdfServerSnapshot,
  );
}
