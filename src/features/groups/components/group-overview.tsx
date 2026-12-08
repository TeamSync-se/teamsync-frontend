"use client";

import {
  ArrowRight,
  Calendar,
  FolderOpen,
  MessageSquare,
  Settings2,
  SquareCheck,
  Users,
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ApiError } from "@/lib/api-client";
import { errorMessage } from "@/lib/form-errors";
import { useGroup } from "../hooks";
import { RoleBadge } from "./role-badge";

const MODULES = [
  { path: "chat", title: "Nhắn tin", icon: MessageSquare, description: "Trao đổi trực tiếp giữa các thành viên trong nhóm." },
  { path: "resources", title: "Tài nguyên", icon: FolderOpen, description: "Lưu trữ tài liệu và liên kết dùng chung của nhóm." },
  { path: "tasks", title: "Nhiệm vụ", icon: SquareCheck, description: "Phân công và theo dõi công việc của nhóm." },
  { path: "meetings", title: "Lịch họp", icon: Calendar, description: "Quản lý các buổi họp và bình chọn khung giờ." },
];

/** Màn hình 2.5 Tổng quan nhóm. Chỉ hiện dữ liệu backend đang có. */
export function GroupOverview({
  groupId,
  transferred,
}: {
  groupId: string;
  transferred?: boolean;
}) {
  const { data: group, error, isPending, refetch } = useGroup(groupId);

  if (isPending) {
    return (
      <div
        role="status"
        aria-label="Đang tải thông tin nhóm"
        className="h-48 animate-pulse rounded-lg border border-border bg-surface-container-low"
      />
    );
  }

  if (!group) {
    // 400 khi `groupId` không phải số, 404 khi không tồn tại hoặc không thuộc nhóm.
    const notFound =
      error instanceof ApiError && (error.status === 404 || error.status === 400);
    return (
      <Card className="flex flex-col items-center gap-3 text-center">
        <p role="alert" className="text-error">
          {notFound ? "Không tìm thấy nhóm" : errorMessage(error)}
        </p>
        {notFound ? (
          <Link href="/groups" className="text-label-md text-primary-container hover:underline">
            Quay lại Nhóm của tôi
          </Link>
        ) : (
          <Button variant="secondary" onClick={() => refetch()}>
            Thử lại
          </Button>
        )}
      </Card>
    );
  }

  return (
    <div className="flex flex-col gap-margin">
      {transferred && (
        <Card
          role="status"
          className="border-primary-fixed-dim bg-primary-subtle text-primary-container"
        >
          Đã chuyển quyền Trưởng nhóm. Bạn hiện là thành viên.
        </Card>
      )}
      <Card className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <RoleBadge role={group.myRole} />
          <h1 className="mt-2 text-headline-lg break-words">{group.name}</h1>
          {group.description && (
            <p className="mt-1 break-words text-secondary-text">{group.description}</p>
          )}
        </div>
        {group.myRole === "LEADER" && (
          <Link
            href={`/groups/${group.id}/settings`}
            className="inline-flex h-10 items-center gap-2 rounded-md border border-border px-4 text-label-md hover:bg-background"
          >
            <Settings2 className="size-4" aria-hidden="true" />
            Chỉnh sửa thông tin nhóm
          </Link>
        )}
      </Card>

      <Card className="flex flex-wrap items-center justify-between gap-3">
        <span className="flex items-center gap-2">
          <Users className="size-5 text-secondary-text" aria-hidden="true" />
          {group.memberCount} thành viên
        </span>
        <Link
          href={`/groups/${group.id}/members`}
          className="flex items-center gap-1 text-label-md text-primary-container hover:underline"
        >
          Xem tất cả thành viên
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </Card>

      <section aria-labelledby="modules-title" className="flex flex-col gap-3">
        <h2 id="modules-title" className="text-headline-sm">Phân hệ làm việc</h2>
        <ul className="grid gap-gutter sm:grid-cols-2">
          {MODULES.map(({ path, title, icon: Icon, description }) => (
            <li key={path}>
              <Link href={`/groups/${group.id}/${path}`} className="block h-full">
                <Card className="h-full hover:border-primary-container">
                  <Icon className="size-6 text-primary-container" aria-hidden="true" />
                  <h3 className="mt-3 text-headline-sm">{title}</h3>
                  <p className="mt-1 text-secondary-text">{description}</p>
                </Card>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
