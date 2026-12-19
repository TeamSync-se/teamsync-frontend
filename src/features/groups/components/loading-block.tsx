type LoadingBlockProps = {
  /** Nội dung đang tải, đọc cho trình đọc màn hình. */
  label: string;
  /** Chiều cao khung chờ, ví dụ `h-48`. */
  heightClass: string;
};

export function LoadingBlock({ label, heightClass }: LoadingBlockProps) {
  return (
    <div
      role="status"
      aria-label={label}
      className={`animate-pulse rounded-lg border border-border bg-surface-container-low ${heightClass}`}
    />
  );
}
