import { Calendar, Clock, Video, Vote } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import {
  formatMeetingSchedule,
  MEETING_STATUS_LABELS,
  parseSafeExternalLink,
} from "@/features/dashboard/format";
import type { DashboardMeetingItem } from "@/features/dashboard/types";

type DashboardMeetingsSectionProps = {
  meetings: DashboardMeetingItem[];
  todayYmd: string;
  hasKeyword: boolean;
};

/** Khối Cuộc họp sắp tới ở cột phải của Dashboard. */
export function DashboardMeetingsSection({
  meetings,
  todayYmd,
  hasKeyword,
}: DashboardMeetingsSectionProps) {
  return (
    <Card className="flex flex-col gap-4 p-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Calendar className="size-5 shrink-0 text-primary-container" aria-hidden="true" />
          <h2 className="text-headline-sm text-primary-text">Cuộc họp sắp tới</h2>
        </div>
        <Badge tone="neutral">{meetings.length} cuộc họp</Badge>
      </div>

      {meetings.length === 0 ? (
        <p className="rounded-md border border-border bg-background/60 px-3 py-4 text-center text-label-sm text-secondary-text">
          {hasKeyword
            ? "Không có cuộc họp nào khớp từ khóa."
            : "Chưa có cuộc họp nào sắp diễn ra."}
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {meetings.map((meeting) => {
            const isVoting = meeting.status === "VOTING";
            const detailHref = `/groups/${meeting.groupId}/meetings/${meeting.id}`;
            const scheduleText = formatMeetingSchedule(
              meeting.confirmedStartTime,
              meeting.confirmedEndTime,
              todayYmd,
            );
            const safeExternalLink = parseSafeExternalLink(meeting.externalLink);

            return (
              <li key={meeting.id}>
                <article className="flex flex-col gap-2.5 rounded-md border border-border bg-background/60 p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="break-words text-label-md font-semibold text-primary-text">
                        {meeting.title}
                      </h3>
                      <p className="mt-0.5 text-label-sm text-secondary-text">
                        {meeting.groupName}
                      </p>
                    </div>
                    <div className="shrink-0">
                      <Badge tone={isVoting ? "info" : "neutral"}>
                        <span className="whitespace-nowrap">
                          {MEETING_STATUS_LABELS[meeting.status]}
                        </span>
                      </Badge>
                    </div>
                  </div>

                  {isVoting ? (
                    <p className="flex items-center gap-1.5 text-label-sm text-secondary-text">
                      <Vote
                        className="size-4 shrink-0 text-primary-container"
                        aria-hidden="true"
                      />
                      <span>Đang lấy ý kiến bình chọn</span>
                    </p>
                  ) : (
                    <p className="flex items-center gap-1.5 text-label-sm text-primary-text">
                      <Clock
                        className="size-4 shrink-0 text-primary-container"
                        aria-hidden="true"
                      />
                      <span>{scheduleText ?? "Chưa có thời gian chốt"}</span>
                    </p>
                  )}

                  <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                    {isVoting ? (
                      <Link
                        href={detailHref}
                        className="inline-flex h-8 items-center gap-1.5 rounded-md bg-primary-container px-3 text-label-sm text-on-primary transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container/30"
                      >
                        <Vote className="size-3.5 shrink-0" aria-hidden="true" />
                        Bình chọn
                      </Link>
                    ) : (
                      <>
                        <Link
                          href={detailHref}
                          className="inline-flex h-8 items-center rounded-md border border-border bg-surface px-3 text-label-sm text-primary-text transition-colors hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container/30"
                        >
                          Chi tiết
                        </Link>
                        {safeExternalLink ? (
                          <a
                            href={safeExternalLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex h-8 items-center gap-1.5 rounded-md bg-primary-container px-3 text-label-sm text-on-primary transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container/30"
                          >
                            <Video className="size-3.5 shrink-0" aria-hidden="true" />
                            Vào họp
                          </a>
                        ) : null}
                      </>
                    )}
                  </div>
                </article>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
