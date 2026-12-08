"use client";

import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import type { GroupMember } from "../types";

type TransferLeaderModalProps = {
  member: GroupMember | null;
  pending: boolean;
  onConfirm: () => void;
  onClose: () => void;
};

export function TransferLeaderModal({
  member,
  pending,
  onConfirm,
  onClose,
}: TransferLeaderModalProps) {
  return (
    <Modal
      open={member !== null}
      onClose={onClose}
      title="Chuyển quyền Trưởng nhóm"
      actions={
        <>
          <Button variant="secondary" onClick={onClose} disabled={pending}>
            Hủy
          </Button>
          <Button onClick={onConfirm} disabled={pending}>
            {pending ? "Đang chuyển..." : "Chuyển quyền"}
          </Button>
        </>
      }
    >
      <p className="text-primary-text">
        Bạn sẽ chuyển quyền Trưởng nhóm cho{" "}
        <strong>{member?.fullName}</strong>. Sau đó bạn trở thành thành viên
        thường và không còn quản lý được nhóm.
      </p>
    </Modal>
  );
}
