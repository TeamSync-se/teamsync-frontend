import { AlertCircle } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

type DashboardFallbackShellProps = {
  description?: string;
  children: ReactNode;
};

/** Khung tiêu đề dùng chung cho các trạng thái lỗi hoặc chưa có nhóm trên Dashboard. */
export function DashboardFallbackShell({
  description,
  children,
}: DashboardFallbackShellProps) {
  return (
    <div className="flex flex-col gap-margin">
      <div>
        <h1 className="text-headline-lg text-primary-text">Dashboard</h1>
        {description ? (
          <p className="mt-1 text-body-md text-secondary-text">{description}</p>
        ) : null}
      </div>
      {children}
    </div>
  );
}

type DashboardErrorStateProps = {
  message: string;
  showResetGroupLink?: boolean;
  onResetGroup?: () => void;
  isRetrying?: boolean;
  onRetry?: () => void;
};

/** Trạng thái lỗi của Dashboard, hiển thị thông báo tiếng Việt từ backend hoặc mạng. */
export function DashboardErrorState({
  message,
  showResetGroupLink = false,
  onResetGroup,
  isRetrying = false,
  onRetry,
}: DashboardErrorStateProps) {
  return (
    <Card className="flex flex-col items-center gap-4 py-10 text-center">
      <div className="flex size-10 items-center justify-center rounded-md bg-error-container text-on-error-container">
        <AlertCircle className="size-5" aria-hidden="true" />
      </div>
      <div className="flex flex-col gap-1">
        <h2 className="text-headline-sm text-primary-text">
          Không tải được Dashboard
        </h2>
        <p role="alert" className="text-body-md text-error">
          {message}
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2">
        {showResetGroupLink ? (
          <Link
            href="/dashboard"
            onClick={onResetGroup}
            className="inline-flex h-10 items-center justify-center rounded-md bg-primary-container px-4 text-label-md text-on-primary transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container/30"
          >
            Xem tất cả nhóm
          </Link>
        ) : null}
        {onRetry ? (
          <Button variant="secondary" onClick={onRetry} disabled={isRetrying}>
            {isRetrying ? "Đang thử lại..." : "Thử lại"}
          </Button>
        ) : null}
      </div>
    </Card>
  );
}
