import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableHead,
  TableHeaderCell,
  TableRow,
} from "@/components/ui/table";
import { MeetingVoteMatrixRow } from "@/features/meetings/components/meeting-vote-matrix-row";
import {
  calculateConsensusPercent,
  formatMatrixSlotHeader,
} from "@/features/meetings/format";
import type { MeetingVotesSummary } from "@/features/meetings/types";

type MeetingVoteMatrixTableProps = {
  votes: MeetingVotesSummary;
  confirmedSlotId: number | null;
};

/** Bảng chi tiết ma trận thành viên × khung giờ có thể cuộn ngang (màn hình 5.4). */
export function MeetingVoteMatrixTable({
  votes,
  confirmedSlotId,
}: MeetingVoteMatrixTableProps) {
  const voterIdsBySlot = new Map<number, Set<number>>(
    votes.timeSlots.map((slot) => [
      slot.id,
      new Set(slot.voters.map((voter) => voter.id)),
    ]),
  );

  return (
    <Table>
      <TableHead>
        <TableRow className="bg-surface-container-low">
          <TableHeaderCell className="min-w-[164px] max-w-[220px] border-r border-border bg-surface-container-low sm:sticky sm:left-0 sm:z-10">
            Thành viên
          </TableHeaderCell>
          {votes.timeSlots.map((slot, index) => {
            const header = formatMatrixSlotHeader(slot.startTime, slot.endTime);
            const isSuggested = slot.isSuggested && slot.voteCount > 0;
            const isConfirmed =
              votes.status === "CONFIRMED" && confirmedSlotId === slot.id;

            return (
              <TableHeaderCell
                key={slot.id}
                className={`min-w-[156px] align-top ${
                  isSuggested ? "bg-primary-subtle/50" : ""
                }`}
              >
                <div className="flex flex-col gap-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-label-md font-semibold text-primary-text">
                      Khung giờ {index + 1}
                    </span>
                    {isSuggested ? <Badge tone="info">Đề xuất</Badge> : null}
                    {isConfirmed ? (
                      <span className="rounded-md bg-primary-container px-1.5 py-0.5 text-label-sm text-on-primary">
                        Đã chốt
                      </span>
                    ) : null}
                  </div>
                  <span className="text-label-sm font-normal whitespace-nowrap text-secondary-text">
                    {header
                      ? `${header.shortDateText} · ${header.timeRangeText}`
                      : slot.startTime}
                  </span>
                </div>
              </TableHeaderCell>
            );
          })}
        </TableRow>
      </TableHead>
      <TableBody>
        {votes.participants.map((participant) => (
          <MeetingVoteMatrixRow
            key={participant.id}
            participant={participant}
            timeSlots={votes.timeSlots}
            voterIdsBySlot={voterIdsBySlot}
          />
        ))}
      </TableBody>
      <tfoot className="border-t border-border bg-surface-container-low">
        <tr>
          <th
            scope="row"
            className="min-w-[164px] max-w-[220px] border-r border-border bg-surface-container-low px-4 py-3 text-left text-label-md font-semibold text-primary-text sm:sticky sm:left-0 sm:z-10"
          >
            Tổng đồng thuận
          </th>
          {votes.timeSlots.map((slot) => {
            const percent = calculateConsensusPercent(
              slot.voteCount,
              votes.totalInvited,
            );
            const isSuggested = slot.isSuggested && slot.voteCount > 0;

            return (
              <td
                key={slot.id}
                className={`px-4 py-3 text-label-md whitespace-nowrap ${
                  isSuggested
                    ? "bg-primary-subtle/50 font-semibold text-primary-container"
                    : "font-medium text-primary-text"
                }`}
              >
                {slot.voteCount} / {votes.totalInvited} phiếu ({percent}%)
              </td>
            );
          })}
        </tr>
      </tfoot>
    </Table>
  );
}
