/** Khung xương hiển thị trong lúc chờ tải dữ liệu Dashboard. */
export function DashboardSkeleton() {
  return (
    <div
      role="status"
      aria-label="Đang tải dashboard"
      className="flex flex-col gap-margin"
    >
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="h-12 w-64 animate-pulse rounded-md border border-border bg-surface-container-low" />
        <div className="h-10 w-full max-w-md animate-pulse rounded-md border border-border bg-surface-container-low" />
      </div>
      <div className="grid grid-cols-1 gap-margin lg:grid-cols-12">
        <div className="h-80 animate-pulse rounded-lg border border-border bg-surface-container-low lg:col-span-8" />
        <div className="flex flex-col gap-margin lg:col-span-4">
          <div className="h-44 animate-pulse rounded-lg border border-border bg-surface-container-low" />
          <div className="h-52 animate-pulse rounded-lg border border-border bg-surface-container-low" />
        </div>
      </div>
    </div>
  );
}
