"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from "@/components/ui/table";
import { errorMessage } from "@/lib/form-errors";
import { useGroupMembers, useTransferLeader } from "../hooks";
import type { Group, GroupMember } from "../types";
import { RoleBadge } from "./role-badge";
import { TransferLeaderModal } from "./transfer-leader-modal";

export function MemberRolesTable({ group }: { group: Group }) {
  const router = useRouter();
  const groupId = String(group.id);
  const { data: members, error, isPending, refetch } = useGroupMembers(groupId);
  const transferLeader = useTransferLeader(groupId);
  const [selectedMember, setSelectedMember] = useState<GroupMember | null>(null);

  const handleConfirmTransfer = () => {
    if (!selectedMember) return;
    transferLeader.mutate(selectedMember.userId, {
      onSuccess: () => router.push(`/groups/${group.id}?transferred=1`),
      onSettled: () => setSelectedMember(null),
    });
  };

  return (
    <Card className="flex flex-col gap-4">
      <div>
        <h2 className="text-headline-sm">Vai trò và quyền thành viên</h2>
        <p className="mt-1 text-secondary-text">
          Tổng số: {group.memberCount} thành viên
        </p>
      </div>

      {transferLeader.error && (
        <p
          role="alert"
          className="rounded-md bg-error-container p-3 text-on-error-container"
        >
          {errorMessage(transferLeader.error)}
        </p>
      )}

      {isPending ? (
        <div
          role="status"
          aria-label="Đang tải danh sách thành viên"
          className="h-32 animate-pulse rounded-lg border border-border bg-surface-container-low"
        />
      ) : !members ? (
        <div className="flex flex-col items-center gap-3 py-4 text-center">
          <p role="alert" className="text-error">
            {errorMessage(error)}
          </p>
          <Button variant="secondary" onClick={() => refetch()}>
            Thử lại
          </Button>
        </div>
      ) : (
        <>
          <Table>
            <TableHead>
              <TableRow>
                <TableHeaderCell>Thành viên</TableHeaderCell>
                <TableHeaderCell>Vai trò</TableHeaderCell>
                <TableHeaderCell>Thao tác</TableHeaderCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {members.map((member) => (
                <TableRow key={member.userId}>
                  <TableCell>
                    <p className="text-label-md text-primary-text">{member.fullName}</p>
                    <p className="text-label-sm text-secondary-text">{member.email}</p>
                  </TableCell>
                  <TableCell>
                    <RoleBadge role={member.role} />
                  </TableCell>
                  <TableCell>
                    {member.role === "MEMBER" ? (
                      <Button
                        variant="secondary"
                        disabled={transferLeader.isPending}
                        onClick={() => setSelectedMember(member)}
                      >
                        Chuyển quyền Trưởng nhóm
                      </Button>
                    ) : (
                      <span className="text-label-sm text-secondary-text">
                        Không thể tự hạ quyền
                      </span>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          {members.length === 1 && (
            <p className="text-secondary-text">
              Nhóm chưa có thành viên nào khác để chuyển quyền Trưởng nhóm.
            </p>
          )}
        </>
      )}

      <TransferLeaderModal
        member={selectedMember}
        pending={transferLeader.isPending}
        onConfirm={handleConfirmTransfer}
        onClose={() => {
          if (!transferLeader.isPending) setSelectedMember(null);
        }}
      />
    </Card>
  );
}
