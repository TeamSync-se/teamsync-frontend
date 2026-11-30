import { AlertCircle } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ApiError } from "@/lib/api-client";

type TasksErrorStateProps = {
  kind: "invalid-group" | "invalid-task" | "api";
  groupId?: number;
  backToTasksHref?: string;
  error?: unknown;
  isRetrying?: boolean;
  onRetry?: () => void;
};

const LINK_SECONDARY_CLASSES =
  "inline-flex h-10 items-center justify-center rounded-md border border-border bg-surface px-4 text-label-md text-primary-text transition-colors hover:bg-background";

/** Trạng thái lỗi thống nhất cho route không hợp lệ, 401, 404 và lỗi 5xx/mạng. */
export function TasksErrorState({
  kind,
  groupId,
  backToTasksHref,
  error,
  isRetrying = false,
  onRetry,
}: TasksErrorStateProps) {
  let title = "Không thể tải dữ liệu nhiệm vụ";
  let detail = "Đã có lỗi xảy ra. Vui lòng thử lại.";
  let showRetry = false;
  let showLogin = false;

  if (kind === "invalid-group") {
    title = "Đường dẫn nhóm không hợp lệ";
    detail = "Mã nhóm trên đường dẫn phải là số nguyên dương.";
  } else if (kind === "invalid-task") {
    title = "Đường dẫn nhiệm vụ không hợp lệ";
    detail = "Mã nhiệm vụ trên đường dẫn phải là số nguyên dương.";
  } else if (error instanceof ApiError) {
    detail = error.message;
    if (error.status === 401 || error.code === "UNAUTHORIZED") {
      title = "Phiên đăng nhập đã hết hạn";
      showLogin = true;
    } else if (error.status === 404 || error.code === "NOT_FOUND") {
      title = backToTasksHref
        ? "Không tìm thấy nhiệm vụ hoặc bạn không có quyền truy cập"
        : "Không tìm thấy nhóm hoặc bạn không có quyền truy cập";
    } else if (error.status === 400) {
      title = "Tham số yêu cầu không hợp lệ";
    } else {
      showRetry = true;
    }
  } else {
    showRetry = true;
  }

  return (
    <Card role="alert" className="flex flex-col items-start gap-4 p-6">
      <div className="flex items-start gap-3">
        <AlertCircle className="mt-0.5 size-5 shrink-0 text-error" aria-hidden="true" />
        <div className="flex flex-col gap-1">
          <h2 className="text-headline-sm text-primary-text">{title}</h2>
          <p className="text-body-md text-secondary-text">{detail}</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {showRetry && onRetry && (
          <Button variant="secondary" disabled={isRetrying} onClick={onRetry}>
            {isRetrying ? "Đang thử lại..." : "Thử lại"}
          </Button>
        )}
        {showLogin && (
          <Link href="/login" className={LINK_SECONDARY_CLASSES}>
            Đăng nhập lại
          </Link>
        )}
        {backToTasksHref && (
          <Link href={backToTasksHref} className={LINK_SECONDARY_CLASSES}>
            Quay lại danh sách nhiệm vụ
          </Link>
        )}
        {(groupId === undefined || !showLogin) && (
          <Link href="/groups" className={LINK_SECONDARY_CLASSES}>
            Quay lại Nhóm của tôi
          </Link>
        )}
      </div>
    </Card>
  );
}
