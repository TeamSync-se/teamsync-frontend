"use client";

import { useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { CreateTaskModal } from "@/features/tasks/components/create-task-modal";
import {
  classifyRoleSyncResult,
  isNotFoundApiError,
  type SyncRoleResult,
} from "@/features/tasks/create-task-errors";
import { taskKeys, useTaskGroupContext } from "@/features/tasks/hooks";

type CreateTaskActionProps = {
  groupId: number;
  hideTrigger?: boolean;
};

const REVOKED_ROLE_MESSAGE =
  "Bạn không còn quyền tạo nhiệm vụ trong nhóm này.";

/**
 * Nút mở modal Tạo nhiệm vụ (màn 6.1 / 6.3).
 * Chỉ hiển thị thao tác tạo khi đã xác định vai trò trong nhóm là `LEADER`.
 */
export function CreateTaskAction({
  groupId,
  hideTrigger = false,
}: CreateTaskActionProps) {
  const queryClient = useQueryClient();
  const groupQuery = useTaskGroupContext(groupId);
  const [open, setOpen] = useState(false);
  const [modalKey, setModalKey] = useState(0);
  const [notice, setNotice] = useState<string | null>(null);
  const [revokedMessage, setRevokedMessage] = useState<string | null>(null);
  const [forbiddenUpdatedAt, setForbiddenUpdatedAt] = useState<number | null>(
    null,
  );

  const isGroupNotFound =
    groupQuery.isError && isNotFoundApiError(groupQuery.error);
  const isRoleBlockedBy403 =
    forbiddenUpdatedAt !== null &&
    groupQuery.dataUpdatedAt === forbiddenUpdatedAt;
  const isLeader =
    groupQuery.data?.myRole === "LEADER" &&
    !isGroupNotFound &&
    !isRoleBlockedBy403;
  const keepModalMounted =
    open && groupQuery.data !== undefined && !isGroupNotFound;
  const noticeBanner = notice ? (
    <p
      role="status"
      className="rounded-md border border-primary-fixed-dim bg-primary-subtle px-3 py-2 text-label-md text-primary-container"
    >
      {notice}
    </p>
  ) : null;

  if (!isLeader && !keepModalMounted) {
    if (noticeBanner) return noticeBanner;
    if (revokedMessage && !isGroupNotFound) {
      return (
        <p role="alert" className="text-label-md text-error">
          {revokedMessage}
        </p>
      );
    }
    return null;
  }

  const handleOpen = () => {
    setNotice(null);
    setRevokedMessage(null);
    setModalKey((prev) => prev + 1);
    setOpen(true);
  };

  const handleCreated = () => {
    setOpen(false);
    setNotice("Đã tạo nhiệm vụ.");
    void queryClient.invalidateQueries({ queryKey: taskKeys.lists(groupId) });
  };

  const handleSyncRole = async (): Promise<SyncRoleResult> => {
    const outcome = classifyRoleSyncResult(await groupQuery.refetch());
    if (outcome.status === "leader") {
      setForbiddenUpdatedAt(null);
      setRevokedMessage(null);
    } else if (outcome.status === "forbidden") {
      setForbiddenUpdatedAt(null);
      setOpen(false);
      setRevokedMessage(REVOKED_ROLE_MESSAGE);
    } else if (outcome.status === "not-found") {
      setOpen(false);
      void queryClient.invalidateQueries({
        queryKey: taskKeys.assignees(groupId),
      });
    }
    return outcome;
  };

  const handleModalClose = () => {
    setOpen(false);
    if (isRoleBlockedBy403 || groupQuery.data?.myRole === "MEMBER") {
      setRevokedMessage(REVOKED_ROLE_MESSAGE);
      void groupQuery.refetch().then((result) => {
        const outcome = classifyRoleSyncResult(result);
        if (outcome.status === "leader") {
          setForbiddenUpdatedAt(null);
          setRevokedMessage(null);
        } else if (outcome.status === "not-found") {
          void queryClient.invalidateQueries({
            queryKey: taskKeys.assignees(groupId),
          });
        }
      });
    }
  };

  const showTrigger = isLeader && !hideTrigger;
  if (!showTrigger && !noticeBanner && !keepModalMounted) return null;

  return (
    <div className="flex flex-wrap items-center gap-3">
      {noticeBanner}
      {showTrigger && (
        <Button onClick={handleOpen}>
          <Plus className="size-4" aria-hidden="true" />
          Tạo nhiệm vụ
        </Button>
      )}
      {keepModalMounted && groupQuery.data && (
        <CreateTaskModal
          key={`${groupId}-${modalKey}`}
          open
          groupId={groupId}
          groupName={groupQuery.data.name}
          isSyncingRole={groupQuery.isFetching}
          onClose={handleModalClose}
          onCreated={handleCreated}
          onForbidden={() => setForbiddenUpdatedAt(groupQuery.dataUpdatedAt)}
          onSyncRole={handleSyncRole}
        />
      )}
    </div>
  );
}
