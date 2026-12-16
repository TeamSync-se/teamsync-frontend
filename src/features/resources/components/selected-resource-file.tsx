import { X } from "lucide-react";
import { fileTypeLabel, formatFileSize } from "../format";
import { ResourceFileIcon } from "./resource-file-icon";

type SelectedResourceFileProps = {
  file: File;
  /** Lỗi của tệp (kiểm tra ở trình duyệt hoặc `errors.file` của backend); `null` khi hợp lệ. */
  error: string | null;
  disabled: boolean;
  onRemove: () => void;
};

const SELECTED_FILE_ERROR_ID = "selected-resource-file-error";

/** Mục "Tệp đã chọn" của màn 4.2, hiển thị cùng cách với danh sách 4.1. */
export function SelectedResourceFile({ file, error, disabled, onRemove }: SelectedResourceFileProps) {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-label-md text-primary-text">Tệp đã chọn (1)</p>
      <div
        className={`flex items-center gap-3 rounded-lg border p-3 ${
          error ? "border-error" : "border-border"
        }`}
      >
        <ResourceFileIcon fileName={file.name} />
        <div className="flex min-w-0 flex-1 flex-col">
          <p className="text-label-md wrap-anywhere text-primary-text">{file.name}</p>
          <p className="text-label-sm text-secondary-text">
            {fileTypeLabel(file.name)} • {formatFileSize(file.size)}
          </p>
        </div>
        <button
          type="button"
          onClick={onRemove}
          disabled={disabled}
          aria-label={`Bỏ tệp ${file.name}`}
          className="flex size-8 shrink-0 items-center justify-center rounded-md text-secondary-text hover:bg-background hover:text-primary-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container/30 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      </div>
      {error && (
        <p id={SELECTED_FILE_ERROR_ID} role="alert" className="text-label-sm text-error">
          {error}
        </p>
      )}
    </div>
  );
}
