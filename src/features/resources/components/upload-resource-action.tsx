"use client";

import { LoaderCircle, Upload } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/lib/api-client";
import { errorMessage } from "@/lib/form-errors";
import { useResourceGroup, useUploadResource } from "../hooks";
import type { UploadResourceInput } from "../types";
import { UploadResourceModal } from "./upload-resource-modal";

/** Kết quả tải lên báo trên trang: thành công, hoặc lỗi khi modal đã đóng lúc đang gửi. */
export type UploadNotice = { tone: "success" | "error"; message: string };

type UploadResourceActionProps = {
  groupId: number;
  onNotice: (notice: UploadNotice | null) => void;
  /** Tải lên thành công: trang xóa từ khóa tìm kiếm và về trang 0. */
  onUploaded: () => void;
};

/**
 * Nút "Tải lên tài nguyên" và modal 4.2. Việc gửi tệp nằm ở đây chứ không ở modal,
 * nên đóng modal khi đang tải lên thì tệp vẫn gửi tiếp và trang vẫn nhận kết quả.
 */
export function UploadResourceAction({ groupId, onNotice, onUploaded }: UploadResourceActionProps) {
  const upload = useUploadResource(groupId);
  const groupQuery = useResourceGroup(groupId);
  const [isOpen, setIsOpen] = useState(false);
  // Đọc trong callback của lần gửi: lúc có kết quả modal còn mở hay đã đóng.
  const isOpenRef = useRef(false);
  // `isPending` cập nhật sau một nhịp (TanStack báo qua `setTimeout(0)`), nên bấm đúp "Tải lên"
  // vẫn lọt qua `disabled`; ref đổi ngay trong lần bấm đầu để không gửi trùng.
  const pendingRef = useRef(false);

  function setModalOpen(open: boolean) {
    isOpenRef.current = open;
    setIsOpen(open);
  }

  // Không `reset` khi đang gửi: `reset` bỏ theo dõi lần gửi đó nên `onSettled` không chạy nữa.
  function clearUploadError() {
    if (!pendingRef.current) upload.reset();
  }

  function openModal() {
    if (pendingRef.current) return;
    clearUploadError();
    onNotice(null);
    setModalOpen(true);
  }

  function submit(input: UploadResourceInput) {
    if (pendingRef.current) return;
    pendingRef.current = true;
    onNotice(null);
    upload.mutate(input, {
      onSuccess: (resource) => {
        setModalOpen(false);
        onNotice({ tone: "success", message: `Đã tải lên ${resource.fileName}` });
        onUploaded();
      },
      onError: (error) => {
        // Nhóm không còn: đóng modal, danh sách tải lại và hiện "Không tìm thấy nhóm".
        if (error instanceof ApiError && error.status === 404) {
          setModalOpen(false);
          return;
        }
        // Modal còn mở thì lỗi hiện trong modal, giữ nguyên tệp và mô tả để gửi lại.
        if (!isOpenRef.current) onNotice({ tone: "error", message: errorMessage(error) });
      },
      onSettled: () => {
        pendingRef.current = false;
      },
    });
  }

  return (
    <>
      <Button onClick={openModal} disabled={upload.isPending} aria-busy={upload.isPending || undefined}>
        {upload.isPending ? (
          <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
        ) : (
          <Upload className="size-4" aria-hidden="true" />
        )}
        {upload.isPending ? "Đang tải lên..." : "Tải lên tài nguyên"}
      </Button>
      {isOpen && (
        <UploadResourceModal
          groupName={groupQuery.data?.name ?? null}
          isUploading={upload.isPending}
          uploadError={upload.error}
          onClearError={clearUploadError}
          onSubmit={submit}
          onClose={() => setModalOpen(false)}
        />
      )}
    </>
  );
}
