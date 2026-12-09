import { ArrowRight, Calendar, FolderKanban, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { initials } from "@/lib/initials";
import type { ReceivedInvitation } from "../types";

const SENT_AT_FORMATTER = new Intl.DateTimeFormat("vi-VN", {
  timeZone: "Asia/Ho_Chi_Minh",
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

function formatSentAt(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  const parts = Object.fromEntries(
    SENT_AT_FORMATTER.formatToParts(date).map((part) => [part.type, part.value]),
  );
  return `${parts.day}/${parts.month}/${parts.year} ${parts.hour}:${parts.minute}`;
}

type InvitationCardProps = {
  invitation: ReceivedInvitation;
  disabled: boolean;
  busyAction: "accept" | "decline" | null;
  onAccept: (invitationId: number) => void;
  onDecline: (invitationId: number) => void;
};

/** Thẻ một lời mời tham gia nhóm trong màn hình 2.3. */
export function InvitationCard({
  invitation,
  disabled,
  busyAction,
  onAccept,
  onDecline,
}: InvitationCardProps) {
  return (
    <Card className="flex flex-col gap-4">
      <div className="flex items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary-subtle text-primary-container">
          <FolderKanban className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-label-sm uppercase text-secondary-text">
            Lời mời tham gia nhóm
          </p>
          <h2 className="text-headline-sm break-words">{invitation.group.name}</h2>
        </div>
      </div>

      {invitation.group.description && (
        <div className="rounded-md bg-surface-container-low p-3">
          <p className="text-label-sm uppercase text-secondary-text">
            Mô tả mục tiêu
          </p>
          <p className="mt-1 break-words text-body-md text-primary-text">
            {invitation.group.description}
          </p>
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="flex items-center gap-3 rounded-md bg-surface-container-low p-3">
          <span
            aria-hidden="true"
            className="flex size-9 shrink-0 items-center justify-center rounded-md bg-secondary-container text-label-md text-on-secondary-container"
          >
            {initials(invitation.inviter.fullName)}
          </span>
          <div className="min-w-0">
            <p className="text-label-sm text-secondary-text">Người gửi lời mời</p>
            <p className="truncate text-label-md text-primary-text">
              {invitation.inviter.fullName}
            </p>
            <p className="text-label-sm text-secondary-text">Trưởng nhóm</p>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-md bg-surface-container-low p-3">
          <span
            aria-hidden="true"
            className="flex size-9 shrink-0 items-center justify-center rounded-md bg-surface-container text-secondary-text"
          >
            <Calendar className="size-4" />
          </span>
          <div className="min-w-0">
            <p className="text-label-sm text-secondary-text">Ngày gửi lời mời</p>
            <p className="text-label-md text-primary-text">
              {formatSentAt(invitation.sentAt)}
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap justify-end gap-2 border-t border-border pt-4">
        <Button
          variant="secondary"
          onClick={() => onDecline(invitation.id)}
          disabled={disabled}
          aria-busy={busyAction === "decline" || undefined}
        >
          <X className="size-4" aria-hidden="true" />
          {busyAction === "decline" ? "Đang từ chối..." : "Từ chối"}
        </Button>
        <Button
          onClick={() => onAccept(invitation.id)}
          disabled={disabled}
          aria-busy={busyAction === "accept" || undefined}
        >
          {busyAction === "accept" ? "Đang tham gia..." : "Tham gia nhóm"}
          <ArrowRight className="size-4" aria-hidden="true" />
        </Button>
      </div>
    </Card>
  );
}
