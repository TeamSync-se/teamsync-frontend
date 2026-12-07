import type { Metadata } from "next";
import { MeetingDetailView } from "@/features/meetings/components/meeting-detail-view";

export const metadata: Metadata = {
  title: "Chi tiết cuộc họp",
};

export default async function GroupMeetingDetailPage({
  params,
}: {
  params: Promise<{ groupId: string; meetingId: string }>;
}) {
  const { groupId, meetingId } = await params;

  return (
    <MeetingDetailView rawGroupId={groupId} rawMeetingId={meetingId} />
  );
}
