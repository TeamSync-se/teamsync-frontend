import { Calendar, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { formatProposedSlot } from "@/features/meetings/format";

type MeetingConfirmedScheduleCardProps = {
  confirmedStartTime: string | null;
  confirmedEndTime: string | null;
  description: string | null;
};

/** Thẻ thời gian chính thức (GMT+7) và nội dung cuộc họp đã chốt (màn hình 5.5). */
export function MeetingConfirmedScheduleCard({
  confirmedStartTime,
  confirmedEndTime,
  description,
}: MeetingConfirmedScheduleCardProps) {
  const confirmedSlot =
    confirmedStartTime && confirmedEndTime
      ? formatProposedSlot(confirmedStartTime, confirmedEndTime)
      : null;

  return (
    <Card className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-label-md uppercase tracking-wide text-secondary-text">
          Thời gian chính thức
        </h2>
        <Badge tone="info">Giờ Việt Nam (GMT+7)</Badge>
      </div>
      {confirmedSlot ? (
        <div className="grid grid-cols-1 gap-4 rounded-lg border border-border bg-background p-4 sm:grid-cols-2">
          <div className="flex items-center gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-md bg-primary-container text-on-primary">
              <Calendar className="size-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-label-md font-semibold text-primary-text">
                {confirmedSlot.weekdayLabel}, {confirmedSlot.dateText}
              </p>
              <p className="text-label-sm text-secondary-text">
                Ngày diễn ra cuộc họp
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-md bg-primary-subtle text-primary-container">
              <Clock className="size-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-label-md font-semibold text-primary-text">
                {confirmedSlot.timeRangeText}
              </p>
              <p className="text-label-sm text-secondary-text">
                Thời lượng {confirmedSlot.durationMinutes} phút (GMT+7)
              </p>
            </div>
          </div>
        </div>
      ) : (
        <p className="rounded-md border border-border bg-background px-4 py-3 text-body-md text-secondary-text">
          Chưa có thông tin thời gian chính thức.
        </p>
      )}
      <div className="space-y-1.5 border-t border-border pt-4">
        <h3 className="text-label-md text-primary-text">
          Nội dung / Mục tiêu cuộc họp
        </h3>
        <p className="whitespace-pre-line text-body-md text-secondary-text">
          {description || "Cuộc họp chưa có mô tả chi tiết."}
        </p>
      </div>
    </Card>
  );
}
