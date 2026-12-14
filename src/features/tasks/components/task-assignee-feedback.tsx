"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import type { ReassignDeniedKind } from "@/features/tasks/reassign-task-errors";

type TaskAssigneeFeedbackProps = {
  groupId: number;
  deniedKind: ReassignDeniedKind;
  showForbiddenPrompt: boolean;
  isSyncingRole: boolean;
  isNetworkError: boolean;
  isRefreshingDetail: boolean;
  generalError: string | null;
  savedNotice: string | null;
  listRefreshError?: string | null;
  forbiddenFallback?: string;
  syncLabel?: string;
  onSyncRole: () => void;
  onRefreshDetail: () => void;
};

/** Hiển thị thông báo lỗi cấp vùng (403, 404, mất mạng, lỗi chung) và trạng thái lưu thành công trên màn hình chi tiết nhiệm vụ. */
export function TaskAssigneeFeedback({
  groupId,
  deniedKind,
  showForbiddenPrompt,
  isSyncingRole,
  isNetworkError,
  isRefreshingDetail,
  generalError,
  savedNotice,
  listRefreshError = null,
  forbiddenFallback = "Bạn không còn quyền phân công nhiệm vụ trong nhóm này.",
  syncLabel = "Đồng bộ lại quyền nhóm",
  onSyncRole,
  onRefreshDetail,
}: TaskAssigneeFeedbackProps) {
  const tasksHref = `/groups/${groupId}/tasks`;

  if (deniedKind === "not-found") {
    return (
      <div
        role="alert"
        className="flex flex-col gap-2 rounded-md bg-error-container p-3 text-body-md text-on-error-container"
      >
        <p>{generalError ?? "Không tìm thấy nhóm hoặc nhiệm vụ này."}</p>
        <div className="flex flex-wrap gap-3 text-label-md">
          <Link href={tasksHref} className="underline">
            Quay lại danh sách nhiệm vụ
          </Link>
          <Link href="/groups" className="underline">
            Về Nhóm của tôi
          </Link>
        </div>
      </div>
    );
  }

  if (deniedKind === "forbidden" || showForbiddenPrompt) {
    return (
      <div
        role="alert"
        className="flex flex-col gap-2 rounded-md bg-error-container p-3 text-body-md text-on-error-container"
      >
        <p>{generalError ?? forbiddenFallback}</p>
        <Button
          variant="secondary"
          disabled={isSyncingRole}
          className="w-fit"
          onClick={onSyncRole}
        >
          {isSyncingRole ? "Đang đồng bộ..." : syncLabel}
        </Button>
      </div>
    );
  }

  return (
    <>
      {generalError && (
        <p role="alert" className="text-label-sm text-error">
          {generalError}
        </p>
      )}
      {isNetworkError && (
        <Button
          variant="secondary"
          disabled={isRefreshingDetail}
          className="w-fit"
          onClick={onRefreshDetail}
        >
          {isRefreshingDetail
            ? "Đang tải lại chi tiết..."
            : "Tải lại chi tiết để kiểm tra"}
        </Button>
      )}
      {savedNotice && (
        <p
          role="status"
          className="rounded-md border border-primary-fixed-dim bg-primary-subtle px-3 py-1.5 text-label-sm text-primary-container"
        >
          {savedNotice}
        </p>
      )}
      {listRefreshError && (
        <p role="alert" className="text-label-sm text-error">
          {listRefreshError}
        </p>
      )}
    </>
  );
}
