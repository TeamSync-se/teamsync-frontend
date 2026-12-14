"use client";

import { CalendarCheck2 } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

type MeetingConfirmActionsProps = {
  groupId: number;
  isPending: boolean;
  hasSelectableSlot: boolean;
};

/** Thanh hành động quay lại hoặc chốt lịch họp chính thức (màn hình 5.4). */
export function MeetingConfirmActions({
  groupId,
  isPending,
  hasSelectableSlot,
}: MeetingConfirmActionsProps) {
  return (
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
        disabled={isPending || !hasSelectableSlot}
      >
        <CalendarCheck2 className="size-4 shrink-0" aria-hidden="true" />
        {isPending ? "Đang chốt lịch..." : "Chốt lịch họp"}
      </Button>
    </div>
  );
}
