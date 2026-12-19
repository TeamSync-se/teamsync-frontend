"use client";

import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { useRemoveMember } from "../hooks";
import type { GroupMember } from "../types";

type RemoveMemberDialogProps = {
  open: boolean;
  groupId: string;
  groupName: string;
  member: GroupMember | null;
  onClose: () => void;
  onRemoved: (member: GroupMember) => void;
  onError: (error: unknown, member: GroupMember) => void;
};

/** Hộp xác nhận loại bỏ thành viên khỏi nhóm, dùng chung cho màn 2.7 và 2.6. */
export function RemoveMemberDialog({
  open,
  groupId,
  groupName,
  member,
  onClose,
  onRemoved,
  onError,
}: RemoveMemberDialogProps) {
  const removeMember = useRemoveMember(groupId);
  const submittingRef = useRef(false);
  const isPending = removeMember.isPending;

  useEffect(() => {
    if (!open || !isPending) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
      }
    };
    window.addEventListener("keydown", handleKeyDown, { capture: true });
    return () => {
      window.removeEventListener("keydown", handleKeyDown, { capture: true });
    };
  }, [open, isPending]);

  const handleClose = () => {
    if (submittingRef.current || isPending) return;
    onClose();
  };

  const handleConfirm = async () => {
    if (!member || submittingRef.current || isPending) return;
    submittingRef.current = true;
    try {
      await removeMember.mutateAsync(member.userId);
      onClose();
      onRemoved(member);
    } catch (error) {
      onClose();
      onError(error, member);
    } finally {
      submittingRef.current = false;
    }
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Xóa thành viên khỏi nhóm"
      actions={
        <>
          <Button variant="secondary" onClick={handleClose} disabled={isPending}>
            Hủy
          </Button>
          <Button
            onClick={handleConfirm}
            variant="danger"
            disabled={isPending || !member}
          >
            {isPending ? "Đang xóa..." : "Xóa khỏi nhóm"}
          </Button>
        </>
      }
    >
      <p className="text-body-md text-primary-text">
        Bạn có chắc chắn muốn xóa{" "}
        <strong className="break-words">{member?.fullName}</strong> khỏi nhóm{" "}
        <strong className="break-words">{groupName}</strong>? Người này sẽ mất
        quyền truy cập nhóm ngay lập tức.
      </p>
    </Modal>
  );
}
