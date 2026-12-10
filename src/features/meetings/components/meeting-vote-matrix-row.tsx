import { TableCell, TableRow } from "@/components/ui/table";
import {
  MeetingVoteCellBadge,
  resolveVoteCellState,
} from "@/features/meetings/components/meeting-vote-cell-badge";
import { getUserInitials } from "@/features/meetings/format";
import type {
  TimeSlotVoteSummary,
  VoteParticipant,
} from "@/features/meetings/types";

type MeetingVoteMatrixRowProps = {
  participant: VoteParticipant;
  timeSlots: TimeSlotVoteSummary[];
  voterIdsBySlot: Map<number, Set<number>>;
};

/** Một dòng thành viên trong bảng ma trận kết quả bình chọn (màn hình 5.4). */
export function MeetingVoteMatrixRow({
  participant,
  timeSlots,
  voterIdsBySlot,
}: MeetingVoteMatrixRowProps) {
  return (
    <TableRow className="group hover:bg-background">
      <TableCell className="min-w-[164px] max-w-[220px] border-r border-border bg-surface group-hover:bg-background sm:sticky sm:left-0 sm:z-10">
        <div className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className="flex size-8 shrink-0 items-center justify-center rounded-md bg-primary-subtle text-label-sm text-primary-container"
          >
            {getUserInitials(participant.fullName)}
          </span>
          <div className="min-w-0">
            <p className="truncate text-label-md text-primary-text">
              {participant.fullName}
            </p>
            <p className="text-label-sm text-secondary-text">
              {participant.hasVoted ? "Đã bình chọn" : "Chưa bình chọn"}
            </p>
          </div>
        </div>
      </TableCell>
      {timeSlots.map((slot) => {
        const voterSet = voterIdsBySlot.get(slot.id);
        const state = resolveVoteCellState(
          participant.hasVoted,
          Boolean(voterSet?.has(participant.id)),
        );

        return (
          <TableCell key={slot.id} className="whitespace-nowrap">
            <MeetingVoteCellBadge state={state} />
          </TableCell>
        );
      })}
    </TableRow>
  );
}
