"use client";

import { CalendarCheck2, Info, SlidersHorizontal } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { MeetingConfirmSlotCard } from "@/features/meetings/components/meeting-confirm-slot-card";
import {
  buildConfirmAdvisoryNotice,
  type ConfirmStatusNotice,
  useConfirmMeetingForm,
} from "@/features/meetings/confirm-hooks";
import type {
  MeetingDetail,
  MeetingVotesSummary,
} from "@/features/meetings/types";

type MeetingConfirmSectionProps = {
  groupId: number;
  meeting: MeetingDetail;
  votes?: MeetingVotesSummary;
  onConfirmed: (confirmed: MeetingDetail) => void;
  onRefresh: () => void;
  onStatusNotice?: (notice: ConfirmStatusNotice) => void;
};

/** Khối chọn khung giờ chính thức, cập nhật liên kết họp và chốt lịch (màn hình 5.4). */
export function MeetingConfirmSection({
  groupId,
  meeting,
  votes,
  onConfirmed,
  onRefresh,
  onStatusNotice,
}: MeetingConfirmSectionProps) {
  const form = useConfirmMeetingForm({
    groupId,
    meeting,
    onConfirmed,
    onRefresh,
    onStatusNotice,
  });
  const voteSlotMap = new Map(
    (votes?.timeSlots ?? []).map((slot) => [slot.id, slot]),
  );

  return (
    <Card className="flex min-w-0 flex-col gap-5">
      <div className="flex items-start gap-2">
        <SlidersHorizontal
          className="mt-0.5 size-5 shrink-0 text-primary-container"
          aria-hidden="true"
        />
        <div className="space-y-1">
          <h2 className="text-headline-sm text-primary-text">
            Tổng kết &amp; Chọn khung giờ chính thức
          </h2>
          <p className="text-body-md text-secondary-text">
            Vui lòng chọn 1 khung giờ phù hợp nhất để hoàn tất thiết lập lịch
            họp cho toàn nhóm.
          </p>
        </div>
      </div>

      <div className="flex items-start gap-3 rounded-md border border-primary-fixed-dim bg-primary-subtle/50 px-4 py-3 text-body-md text-primary-text">
        <Info
          className="mt-0.5 size-4 shrink-0 text-primary-container"
          aria-hidden="true"
        />
        <p>{buildConfirmAdvisoryNotice(votes)}</p>
      </div>

      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          void form.submitConfirm();
        }}
        className="flex flex-col gap-5"
      >
        {meeting.timeSlots.length === 0 ? (
          <p className="rounded-md border border-border bg-background px-4 py-6 text-center text-body-md text-secondary-text">
            Cuộc họp hiện chưa có khung giờ đề xuất nào để chốt lịch.
          </p>
        ) : (
          <fieldset className="min-w-0">
            <legend className="sr-only">Chọn khung giờ chính thức</legend>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {meeting.timeSlots.map((slot, index) => (
                <MeetingConfirmSlotCard
                  key={slot.id}
                  slot={slot}
                  slotIndex={index}
                  voteSlot={voteSlotMap.get(slot.id)}
                  totalInvited={votes?.totalInvited ?? meeting.totalInvited}
                  selected={form.selectedSlotId === slot.id}
                  isExpired={form.expiredSlotIds.has(slot.id)}
                  disabled={form.isPending}
                  onSelect={form.selectSlot}
                />
              ))}
            </div>
          </fieldset>
        )}

        {meeting.timeSlots.length > 0 && !form.hasSelectableSlot ? (
          <div
            role="alert"
            className="rounded-md border border-error-container bg-error-container/40 px-3 py-2 text-body-md text-on-error-container"
          >
            Tất cả khung giờ đề xuất đã kết thúc. Không còn khung giờ hợp lệ để
            chốt lịch.
          </div>
        ) : null}
        {form.slotError ? (
          <p role="alert" className="text-label-sm text-error">
            {form.slotError}
          </p>
        ) : null}

        <div className="rounded-lg border border-border bg-background p-4">
          <Input
            id="confirm-external-link"
            type="text"
            inputMode="url"
            label="Liên kết phòng họp trực tuyến (Google Meet, Zoom, Microsoft Teams...)"
            placeholder="https://meet.google.com/cnpm-progress-sync"
            value={form.externalLink}
            disabled={form.isPending}
            error={form.externalLinkError ?? undefined}
            onChange={(event) => form.changeExternalLink(event.target.value)}
          />
          <p className="mt-1.5 text-label-sm text-secondary-text">
            Giữ nguyên nếu không thay đổi, nhập URL mới để cập nhật hoặc xóa
            trắng để bỏ liên kết phòng họp.
          </p>
        </div>

        {form.formError ? (
          <div
            role="alert"
            className="rounded-md border border-error-container bg-error-container/40 px-3 py-2 text-body-md text-on-error-container"
          >
            {form.formError}
          </div>
        ) : null}

        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-border pt-4">
          <Link
            href={`/groups/${groupId}/meetings`}
            className="inline-flex h-10 items-center justify-center rounded-md border border-border bg-surface px-4 text-label-md text-primary-text transition-colors hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container/30"
          >
            Quay lại Lịch họp
          </Link>
          <Button
            type="submit"
            variant="primary"
            disabled={form.isPending || !form.hasSelectableSlot}
          >
            <CalendarCheck2 className="size-4 shrink-0" aria-hidden="true" />
            {form.isPending ? "Đang chốt lịch..." : "Chốt lịch họp"}
          </Button>
        </div>
      </form>
    </Card>
  );
}
