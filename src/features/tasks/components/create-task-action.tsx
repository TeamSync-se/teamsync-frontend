"use client";

import { useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { CreateTaskModal } from "@/features/tasks/components/create-task-modal";
import { taskKeys, useTaskGroupContext } from "@/features/tasks/hooks";
import { ApiError } from "@/lib/api-client";

type CreateTaskActionProps = {
  groupId: number;
  hideTrigger?: boolean;
};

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

  const isLeader =
    groupQuery.isSuccess && groupQuery.data.myRole === "LEADER";

  if (!isLeader) {
    if (notice) {
      return (
        <p
          role="status"
          className="rounded-md border border-primary-fixed-dim bg-primary-subtle px-3 py-2 text-label-md text-primary-container"
        >
          {notice}
        </p>
      );
    }
    if (revokedMessage) {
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

  const handleSyncRole = async (): Promise<boolean> => {
    const result = await groupQuery.refetch();
    if (result.data?.myRole === "LEADER") {
      setRevokedMessage(null);
      return true;
    }
    if (result.data?.myRole === "MEMBER") {
      setOpen(false);
      setRevokedMessage("Bạn không còn quyền tạo nhiệm vụ trong nhóm này.");
      return false;
    }
    if (result.error instanceof ApiError && result.error.status === 404) {
      setOpen(false);
      void queryClient.invalidateQueries({
        queryKey: taskKeys.assignees(groupId),
      });
    }
    return false;
  };

  if (hideTrigger && !notice && !open) {
    return null;
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      {notice && (
        <p
          role="status"
          className="rounded-md border border-primary-fixed-dim bg-primary-subtle px-3 py-2 text-label-md text-primary-container"
        >
          {notice}
        </p>
      )}
      {!hideTrigger && (
        <Button onClick={handleOpen}>
          <Plus className="size-4" aria-hidden="true" />
          Tạo nhiệm vụ
        </Button>
      )}
      {open && (
        <CreateTaskModal
          key={`${groupId}-${modalKey}`}
          open
          groupId={groupId}
          groupName={groupQuery.data.name}
          isSyncingRole={groupQuery.isFetching}
          onClose={() => setOpen(false)}
          onCreated={handleCreated}
          onSyncRole={handleSyncRole}
        />
      )}
    </div>
  );
}
