import { ExternalLink } from "lucide-react";
import { Card } from "@/components/ui/card";
import { MeetingStatusBadge } from "@/features/meetings/components/meeting-status-badge";
import {
  getUserInitials,
  parseSafeExternalLink,
} from "@/features/meetings/format";
import type {
  MeetingDetail,
  MeetingVotesSummary,
} from "@/features/meetings/types";

type MeetingInfoCardProps = {
  meeting: MeetingDetail;
  votes?: MeetingVotesSummary;
};

/** Thẻ thông tin tổng quan cuộc họp (bỏ hạn chót bình chọn theo phạm vi Milestone 1). */
export function MeetingInfoCard({ meeting, votes }: MeetingInfoCardProps) {
  const externalLink = parseSafeExternalLink(meeting.externalLink);
  const sectionLabel =
    meeting.status === "VOTING"
      ? "Bình chọn thời gian họp"
      : "Lịch họp đã chốt";

  return (
    <Card className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <p className="text-label-sm uppercase tracking-wide text-secondary-text">
          {sectionLabel}
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-headline-lg text-primary-text">
            {meeting.title}
          </h1>
          <MeetingStatusBadge status={meeting.status} />
        </div>
        {meeting.description ? (
          <p className="text-body-md text-secondary-text">
            {meeting.description}
          </p>
        ) : null}
        {meeting.status === "VOTING" && externalLink ? (
          <div className="pt-1">
            <a
              href={externalLink.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex max-w-full items-center gap-1.5 rounded-md border border-border bg-background px-3 py-1.5 text-label-sm text-primary-container transition-colors hover:bg-primary-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container/30"
            >
              <ExternalLink className="size-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">{externalLink.label}</span>
            </a>
          </div>
        ) : null}
      </div>

      <div className="grid grid-cols-1 gap-4 border-t border-border pt-4 sm:grid-cols-2">
        <div className="flex items-center gap-3">
          <div
            aria-hidden="true"
            className="flex size-10 shrink-0 items-center justify-center rounded-md bg-primary-container text-label-md text-on-primary"
          >
            {getUserInitials(meeting.creator.fullName)}
          </div>
          <div className="min-w-0">
            <p className="text-label-sm text-secondary-text">Người tổ chức</p>
            <p className="truncate text-label-md text-primary-text">
              {meeting.creator.fullName}
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-label-sm text-secondary-text">
              Thành viên được mời ({meeting.totalInvited} người)
            </p>
            {votes ? (
              <span className="text-label-sm text-secondary-text">
                Đã bình chọn: {votes.totalVoted}/{votes.totalInvited}
              </span>
            ) : null}
          </div>
          <div className="flex flex-wrap gap-2">
            {meeting.participants.map((participant) => (
              <span
                key={participant.id}
                className="inline-flex items-center gap-1.5 rounded-md border border-border bg-background px-2 py-1 text-label-sm text-primary-text"
              >
                <span
                  aria-hidden="true"
                  className="flex size-5 shrink-0 items-center justify-center rounded-md bg-primary-subtle text-label-sm text-primary-container"
                >
                  {getUserInitials(participant.fullName)}
                </span>
                <span>{participant.fullName}</span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </Card>
  );
}
