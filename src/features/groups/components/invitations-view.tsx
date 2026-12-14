"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { errorMessage } from "@/lib/form-errors";
import {
  useAcceptInvitation,
  useDeclineInvitation,
  useMyInvitations,
} from "../hooks";
import { InvitationCard } from "./invitation-card";

/** Màn hình 2.3 Danh sách lời mời tham gia nhóm. */
export function InvitationsView() {
  const router = useRouter();
  const { data: invitations, error, isPending, refetch, isFetching } =
    useMyInvitations();
  const acceptMutation = useAcceptInvitation();
  const declineMutation = useDeclineInvitation();
  const [busy, setBusy] = useState<{
    id: number;
    action: "accept" | "decline";
  } | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  async function handleAccept(invitationId: number) {
    if (busy) return;
    setActionError(null);
    setBusy({ id: invitationId, action: "accept" });
    try {
      const group = await acceptMutation.mutateAsync(invitationId);
      router.push(`/groups/${group.id}`);
    } catch (err) {
      setActionError(errorMessage(err));
      setBusy(null);
    }
  }

  async function handleDecline(invitationId: number) {
    if (busy) return;
    setActionError(null);
    setBusy({ id: invitationId, action: "decline" });
    try {
      await declineMutation.mutateAsync(invitationId);
    } catch (err) {
      setActionError(errorMessage(err));
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="flex flex-col gap-margin">
      <div>
        <h1 className="text-headline-lg">Lời mời tham gia nhóm</h1>
        <p className="mt-1 text-secondary-text">
          Xem và phản hồi các lời mời tham gia không gian làm việc nhóm.
        </p>
      </div>

      {actionError && (
        <p
          role="alert"
          className="rounded-md bg-error-container p-3 text-on-error-container"
        >
          {actionError}
        </p>
      )}

      {isPending ? (
        <div
          role="status"
          aria-label="Đang tải danh sách lời mời"
          className="flex flex-col gap-gutter"
        >
          {[0, 1].map((item) => (
            <div
              key={item}
              className="h-52 animate-pulse rounded-lg border border-border bg-surface-container-low"
            />
          ))}
        </div>
      ) : !invitations ? (
        <Card className="flex flex-col items-center gap-3 text-center">
          <p role="alert" className="text-error">
            {errorMessage(error)}
          </p>
          <Button variant="secondary" onClick={() => refetch()} disabled={isFetching}>
            Thử lại
          </Button>
        </Card>
      ) : invitations.length === 0 ? (
        <Card className="flex flex-col items-center gap-3 text-center">
          <p className="text-secondary-text">Bạn chưa có lời mời nào</p>
        </Card>
      ) : (
        <ul className="flex flex-col gap-gutter">
          {invitations.map((invitation) => (
            <li key={invitation.id} className="min-w-0">
              <InvitationCard
                invitation={invitation}
                disabled={busy !== null}
                busyAction={busy?.id === invitation.id ? busy.action : null}
                onAccept={handleAccept}
                onDecline={handleDecline}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
