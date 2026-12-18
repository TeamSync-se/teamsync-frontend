import { Mail, Users } from "lucide-react";
import Link from "next/link";
import { Card } from "@/components/ui/card";

/** Trạng thái rỗng khi người dùng chưa tham gia nhóm làm việc nào (UC16 kịch bản 2a). */
export function DashboardNoGroupEmpty() {
  return (
    <Card className="flex flex-col items-center gap-4 py-12 text-center">
      <div className="flex size-11 items-center justify-center rounded-md bg-primary-subtle text-primary-container">
        <Users className="size-5" aria-hidden="true" />
      </div>
      <div className="max-w-md space-y-1">
        <h2 className="text-headline-sm text-primary-text">
          Bạn chưa tham gia nhóm nào
        </h2>
        <p className="text-body-md text-secondary-text">
          Hãy tạo nhóm làm việc mới hoặc kiểm tra lời mời tham gia nhóm để bắt đầu theo dõi nhiệm vụ và lịch họp tại đây.
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/groups"
          className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-primary-container px-4 text-label-md text-on-primary transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container/30"
        >
          <Users className="size-4" aria-hidden="true" />
          Tạo nhóm
        </Link>
        <Link
          href="/invitations"
          className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-border bg-surface px-4 text-label-md text-primary-text transition-colors hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container/30"
        >
          <Mail className="size-4" aria-hidden="true" />
          Lời mời tham gia
        </Link>
      </div>
    </Card>
  );
}
