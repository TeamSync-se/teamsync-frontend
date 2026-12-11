import { Check, Clock, X } from "lucide-react";

export type VoteMatrixCellState = "available" | "busy" | "not_voted";

/** Xác định chính xác 1 trong 3 trạng thái ô ma trận bình chọn theo hợp đồng API mục 7. */
export function resolveVoteCellState(
  hasVoted: boolean,
  isVoter: boolean,
): VoteMatrixCellState {
  if (!hasVoted) return "not_voted";
  return isVoter ? "available" : "busy";
}

const CELL_STYLES: Record<
  VoteMatrixCellState,
  { label: string; className: string }
> = {
  available: {
    label: "Có thể",
    className:
      "border-primary-fixed-dim bg-primary-subtle text-primary-container",
  },
  busy: {
    label: "Bận",
    className: "border-border bg-surface-container text-on-surface-variant",
  },
  not_voted: {
    label: "Chưa bình chọn",
    className:
      "border-dashed border-outline-variant bg-surface text-secondary-text",
  },
};

type MeetingVoteCellBadgeProps = {
  state: VoteMatrixCellState;
};

/** Nhãn trạng thái của một thành viên tại một khung giờ trên ma trận kết quả. */
export function MeetingVoteCellBadge({ state }: MeetingVoteCellBadgeProps) {
  const config = CELL_STYLES[state];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-label-sm whitespace-nowrap ${config.className}`}
    >
      {state === "available" ? (
        <Check className="size-3.5 shrink-0" aria-hidden="true" />
      ) : state === "busy" ? (
        <X className="size-3.5 shrink-0" aria-hidden="true" />
      ) : (
        <Clock className="size-3.5 shrink-0" aria-hidden="true" />
      )}
      <span>{config.label}</span>
    </span>
  );
}
