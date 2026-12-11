import { Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { getUserInitials } from "@/features/meetings/format";
import type { MeetingUserSummary } from "@/features/meetings/types";

type MeetingConfirmedParticipantsCardProps = {
  participants: MeetingUserSummary[];
  creatorId: number;
};

/** Danh sách thành viên tham gia cuộc họp đã chốt (màn hình 5.5). */
export function MeetingConfirmedParticipantsCard({
  participants,
  creatorId,
}: MeetingConfirmedParticipantsCardProps) {
  return (
    <Card className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Users
            className="size-4 shrink-0 text-primary-container"
            aria-hidden="true"
          />
          <h2 className="text-label-md uppercase tracking-wide text-secondary-text">
            Thành viên tham gia
          </h2>
        </div>
        <Badge tone="neutral">{participants.length} người</Badge>
      </div>

      {participants.length === 0 ? (
        <p className="rounded-md border border-border bg-background px-4 py-4 text-center text-body-md text-secondary-text">
          Chưa có thành viên tham gia nào hiện còn thuộc nhóm.
        </p>
      ) : (
        <ul className="divide-y divide-border rounded-lg border border-border">
          {participants.map((participant) => {
            const isCreator = participant.id === creatorId;
            return (
              <li
                key={participant.id}
                className="flex items-center justify-between gap-3 px-4 py-3"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    aria-hidden="true"
                    className={`flex size-9 shrink-0 items-center justify-center rounded-md text-label-sm ${
                      isCreator
                        ? "bg-primary-container text-on-primary"
                        : "bg-surface-container text-primary-text"
                    }`}
                  >
                    {getUserInitials(participant.fullName)}
                  </span>
                  <span className="truncate text-label-md text-primary-text">
                    {participant.fullName}
                  </span>
                </div>
                <Badge tone={isCreator ? "info" : "neutral"}>
                  {isCreator ? "Tổ chức" : "Tham gia"}
                </Badge>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
