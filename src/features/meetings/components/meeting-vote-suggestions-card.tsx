import { Info, ListChecks } from "lucide-react";
import { Card } from "@/components/ui/card";
import { MeetingVoteSummaryCard } from "@/features/meetings/components/meeting-vote-summary-card";
import type { MeetingVotesSummary } from "@/features/meetings/types";

type MeetingVoteSuggestionsCardProps = {
  votes: MeetingVotesSummary;
  confirmedSlotId: number | null;
};

/** Khối tổng kết theo từng khung giờ và hiển thị tất cả gợi ý theo QĐ07 (màn hình 5.4). */
export function MeetingVoteSuggestionsCard({
  votes,
  confirmedSlotId,
}: MeetingVoteSuggestionsCardProps) {
  const suggestedEntries = votes.timeSlots
    .map((slot, index) => ({ slot, number: index + 1 }))
    .filter(({ slot }) => slot.isSuggested && slot.voteCount > 0);

  const suggestedLabels = suggestedEntries
    .map(({ number }) => `Khung giờ ${number}`)
    .join(", ");
  const topVoteCount = suggestedEntries[0]?.slot.voteCount ?? 0;

  const advisoryText =
    votes.totalInvited === 0
      ? "Chưa có thành viên nào trong danh sách mời (0/0) nên hệ thống chưa gợi ý khung giờ nào. Theo quy định QĐ07, kết quả gợi ý chỉ mang tính đề xuất, người tổ chức có toàn quyền quyết định và hệ thống không tự động chốt lịch."
      : votes.totalVoted === 0 || suggestedEntries.length === 0
        ? `Hiện có ${votes.totalVoted}/${votes.totalInvited} thành viên bình chọn nên chưa có khung giờ nào được gợi ý. Theo quy định QĐ07, kết quả gợi ý chỉ mang tính đề xuất, người tổ chức có toàn quyền quyết định và hệ thống không tự động chốt lịch.`
        : suggestedEntries.length >= 2
          ? `${suggestedLabels} đang hòa số phiếu tham dự cao nhất (${topVoteCount}/${votes.totalInvited} thành viên). Gợi ý này chỉ mang tính đề xuất, người tổ chức có toàn quyền quyết định khung giờ phù hợp và hệ thống không tự động chốt lịch.`
          : `${suggestedLabels} đang được gợi ý phù hợp nhất (${topVoteCount}/${votes.totalInvited} thành viên). Gợi ý này chỉ mang tính đề xuất, người tổ chức có toàn quyền quyết định khung giờ phù hợp và hệ thống không tự động chốt lịch.`;

  const hasSuggestions = suggestedEntries.length > 0;

  return (
    <Card className="flex min-w-0 flex-col gap-4">
      <div className="flex items-start gap-2">
        <ListChecks
          className="mt-0.5 size-5 shrink-0 text-primary-container"
          aria-hidden="true"
        />
        <div className="space-y-1">
          <h2 className="text-headline-sm text-primary-text">
            Tổng kết &amp; Gợi ý khung giờ
          </h2>
          <p className="text-body-md text-secondary-text">
            {votes.status === "CONFIRMED"
              ? "Kết quả tổng hợp và khung giờ gợi ý được lưu để các thành viên trong nhóm tham chiếu."
              : "Tổng hợp số phiếu và mức độ đồng thuận của từng khung giờ đề xuất."}
          </p>
        </div>
      </div>

      <div
        className={`flex items-start gap-3 rounded-md border px-4 py-3 text-body-md text-primary-text ${
          hasSuggestions
            ? "border-primary-fixed-dim bg-primary-subtle/50"
            : "border-border bg-background"
        }`}
      >
        <Info
          className="mt-0.5 size-4 shrink-0 text-primary-container"
          aria-hidden="true"
        />
        <div className="space-y-1">
          <p>{advisoryText}</p>
          {votes.status === "CONFIRMED" ? (
            <p className="text-label-sm text-secondary-text">
              Cuộc họp này đã được chốt lịch chính thức; bảng tổng kết bên dưới
              chỉ dùng để tham chiếu.
            </p>
          ) : null}
        </div>
      </div>

      {votes.timeSlots.length === 0 ? (
        <p className="rounded-md border border-border bg-background px-4 py-6 text-center text-body-md text-secondary-text">
          Chưa có khung giờ đề xuất nào trong cuộc họp này.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {votes.timeSlots.map((slot, index) => (
            <MeetingVoteSummaryCard
              key={slot.id}
              slot={slot}
              slotIndex={index}
              totalInvited={votes.totalInvited}
              isConfirmedSlot={
                votes.status === "CONFIRMED" && confirmedSlotId === slot.id
              }
            />
          ))}
        </div>
      )}
    </Card>
  );
}
