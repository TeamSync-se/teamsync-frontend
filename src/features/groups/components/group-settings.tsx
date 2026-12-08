"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ApiError } from "@/lib/api-client";
import { errorMessage } from "@/lib/form-errors";
import { useGroup } from "../hooks";
import { GroupInfoForm } from "./group-info-form";
import { MemberRolesTable } from "./member-roles-table";

/** Màn hình 2.6 Quản lý nhóm. Chỉ Trưởng nhóm mới có quyền chỉnh sửa và chuyển quyền. */
export function GroupSettings({ groupId }: { groupId: string }) {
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

  if (group.myRole !== "LEADER") {
    return (
      <Card className="flex flex-col items-center gap-3 text-center">
        <p className="text-primary-text">Chỉ Trưởng nhóm được quản lý nhóm.</p>
        <Link
          href={`/groups/${group.id}`}
          className="text-label-md text-primary-container hover:underline"
        >
          Về trang tổng quan nhóm
        </Link>
      </Card>
    );
  }

  return (
    <div className="flex flex-col gap-margin">
      <h1 className="text-headline-lg">Quản lý nhóm</h1>
      <GroupInfoForm group={group} />
      <MemberRolesTable group={group} />
    </div>
  );
}
