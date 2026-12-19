import { Button } from "@/components/ui/button";

type DashboardRefreshErrorBannerProps = {
  message: string;
  isFetching: boolean;
  onRetry: () => void;
};

/** Banner báo lỗi khi làm mới thất bại nhưng vẫn giữ dữ liệu Dashboard đang hiển thị. */
export function DashboardRefreshErrorBanner({
  message,
  isFetching,
  onRetry,
}: DashboardRefreshErrorBannerProps) {
  return (
    <div
      role="alert"
      className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-error-container bg-error-container/40 px-4 py-3 text-label-md text-on-error-container"
    >
      <span>{message}</span>
      <Button
        variant="secondary"
        onClick={onRetry}
        disabled={isFetching}
        className="h-8 px-3 text-label-sm"
      >
        Thử lại
      </Button>
    </div>
  );
}
