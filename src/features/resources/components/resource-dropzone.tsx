"use client";

import { CloudUpload } from "lucide-react";
import { useRef, useState, type DragEvent } from "react";
import { RESOURCE_FILE_ACCEPT } from "../upload-validation";

type ResourceDropzoneProps = {
  disabled: boolean;
  /** Mỗi lần chỉ nhận một tệp; kéo thả nhiều tệp thì lấy tệp đầu tiên. */
  onSelect: (file: File) => void;
};

/** Vùng kéo thả tệp kèm nút "Duyệt từ thiết bị" (prototype 4.2). */
export function ResourceDropzone({ disabled, onSelect }: ResourceDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  function handleDragOver(event: DragEvent<HTMLDivElement>) {
    // Luôn chặn mặc định để trình duyệt không mở tệp thay cho trang.
    event.preventDefault();
    event.dataTransfer.dropEffect = disabled ? "none" : "copy";
    if (!disabled) setIsDragging(true);
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files[0];
    if (!disabled && file) onSelect(file);
  }

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      className={`flex flex-col items-center gap-2 rounded-lg border-2 border-dashed px-4 py-8 text-center transition-colors ${
        isDragging ? "border-primary-container bg-primary-subtle" : "border-border bg-background"
      } ${disabled ? "opacity-50" : ""}`}
    >
      <CloudUpload className="size-8 text-primary-container" aria-hidden="true" />
      <p className="text-body-md text-primary-text">
        Kéo thả tệp vào đây hoặc{" "}
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={disabled}
          className="rounded-md font-medium text-primary-container hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container/30 disabled:cursor-not-allowed disabled:no-underline"
        >
          Duyệt từ thiết bị
        </button>
      </p>
      <p className="text-label-sm text-secondary-text">
        Hỗ trợ PDF, DOCX, PNG, JPG, FIG, ZIP (tối đa 50MB)
      </p>
      <input
        ref={inputRef}
        type="file"
        accept={RESOURCE_FILE_ACCEPT}
        hidden
        tabIndex={-1}
        onChange={(event) => {
          const file = event.target.files?.[0];
          // Xóa giá trị để chọn lại đúng tệp vừa bỏ vẫn nhận được sự kiện.
          event.target.value = "";
          if (file) onSelect(file);
        }}
      />
    </div>
  );
}
