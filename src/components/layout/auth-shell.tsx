import { Users } from "lucide-react";
import type { ReactNode } from "react";

/** Khung cho trang chưa đăng nhập: thẻ nội dung có logo, căn giữa trên nền xám nhạt. */
export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 py-8">
      <main className="w-full max-w-md rounded-lg border border-border bg-surface p-margin sm:p-space-xl">
        <div className="mb-6 flex items-center justify-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-lg bg-primary-container text-on-primary">
            <Users className="size-5" aria-hidden="true" />
          </span>
          <span className="text-headline-lg">TeamSync</span>
        </div>
        {children}
      </main>
    </div>
  );
}
