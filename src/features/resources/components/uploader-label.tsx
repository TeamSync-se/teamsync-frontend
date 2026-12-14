import { initials } from "@/lib/initials";
import type { ResourceUploader } from "../types";

type UploaderLabelProps = {
  uploader: ResourceUploader;
  isCurrentUser: boolean;
};

/** Avatar chữ viết tắt và họ tên người tải lên; thêm "(Bạn)" khi là người đang đăng nhập. */
export function UploaderLabel({ uploader, isCurrentUser }: UploaderLabelProps) {
  return (
    <span className="flex min-w-0 items-center gap-2">
      <span
        aria-hidden="true"
        className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary-subtle text-label-sm text-primary"
      >
        {initials(uploader.fullName)}
      </span>
      <span className="truncate text-primary-text">{uploader.fullName}</span>
      {isCurrentUser && (
        <span className="shrink-0 text-label-sm text-secondary-text">(Bạn)</span>
      )}
    </span>
  );
}
