import type { ReactNode } from "react";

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
