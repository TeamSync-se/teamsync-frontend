"use client";

import { LoaderCircle, Upload } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { Textarea } from "@/components/ui/textarea";
import { ApiError } from "@/lib/api-client";
import { errorMessage } from "@/lib/form-errors";
import type { UploadResourceInput } from "../types";
import {
  countCodePoints,
  MAX_RESOURCE_DESCRIPTION_LENGTH,
  validateResourceDescription,
  validateResourceFile,
} from "../upload-validation";
import { ResourceDropzone } from "./resource-dropzone";
import { SelectedResourceFile } from "./selected-resource-file";

const FORM_ID = "upload-resource-form";
const UPLOAD_FIELDS = ["file", "description"];

type UploadResourceModalProps = {
  /** `null` khi chưa tải được tên nhóm: ẩn dòng "Không gian làm việc". */
  groupName: string | null;
  isUploading: boolean;
  /** Lỗi của lần gửi gần nhất; `null` khi chưa gửi hoặc đã xóa lỗi. */
  uploadError: unknown;
  onClearError: () => void;
  onSubmit: (input: UploadResourceInput) => void;
  onClose: () => void;
};

function serverFieldError(error: unknown, field: string): string | null {
  if (!(error instanceof ApiError)) return null;
  return error.fieldErrors.find((item) => item.field === field)?.message ?? null;
}

/** Modal "Tải lên tài nguyên" (prototype 4.2). Chỉ gắn vào trang khi mở, nên mở lại là trống. */
export function UploadResourceModal({
  groupName,
  isUploading,
  uploadError,
  onClearError,
  onSubmit,
  onClose,
}: UploadResourceModalProps) {
  const [file, setFile] = useState<File | null>(null);
  const [description, setDescription] = useState("");

  const fileClientError = file ? validateResourceFile(file) : null;
  const descriptionClientError = validateResourceDescription(description);
  const fileError = fileClientError ?? serverFieldError(uploadError, "file");
  const descriptionError = descriptionClientError ?? serverFieldError(uploadError, "description");
  const hasFieldError =
    uploadError instanceof ApiError &&
    uploadError.fieldErrors.some((item) => UPLOAD_FIELDS.includes(item.field));
  const generalError = uploadError && !hasFieldError ? errorMessage(uploadError) : null;
  const canSubmit =
    file !== null && !fileClientError && !descriptionClientError && !isUploading;

  function selectFile(next: File | null) {
    onClearError();
    setFile(next);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (file && canSubmit) onSubmit({ file, description });
  }

  return (
    <Modal
      open
      onClose={onClose}
      title="Tải lên tài nguyên"
      actions={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isUploading}>
            Hủy
          </Button>
          <Button type="submit" form={FORM_ID} disabled={!canSubmit} aria-busy={isUploading || undefined}>
            {isUploading ? (
              <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <Upload className="size-4" aria-hidden="true" />
            )}
            {isUploading ? "Đang tải lên..." : "Tải lên"}
          </Button>
        </>
      }
    >
      <form id={FORM_ID} onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        {groupName && (
          <p className="-mt-2 text-body-md wrap-anywhere text-secondary-text">
            Không gian làm việc: <span className="font-medium text-primary-text">{groupName}</span>
          </p>
        )}
        <ResourceDropzone disabled={isUploading} onSelect={selectFile} />
        {file && (
          <SelectedResourceFile
            file={file}
            error={fileError}
            disabled={isUploading}
            onRemove={() => selectFile(null)}
          />
        )}
        <div className="flex flex-col gap-1">
          <Textarea
            id="resource-description"
            label="Mô tả (không bắt buộc)"
            rows={3}
            value={description}
            onChange={(event) => {
              onClearError();
              setDescription(event.target.value);
            }}
            disabled={isUploading}
            error={descriptionError ?? undefined}
            placeholder="Nội dung chính của tệp, phiên bản..."
          />
          <p aria-live="polite" className="text-right text-label-sm text-secondary-text">
            {countCodePoints(description.trim())}/{MAX_RESOURCE_DESCRIPTION_LENGTH}
          </p>
        </div>
        {generalError && (
          <p role="alert" className="rounded-md bg-error-container p-3 text-on-error-container">
            {generalError}
          </p>
        )}
      </form>
    </Modal>
  );
}
