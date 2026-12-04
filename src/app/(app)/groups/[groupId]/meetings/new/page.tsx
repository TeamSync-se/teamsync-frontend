import type { Metadata } from "next";
import { CreateMeetingView } from "@/features/meetings/components/create-meeting-view";

export const metadata: Metadata = {
  title: "Tạo cuộc họp mới",
};

export default async function NewGroupMeetingPage({
  params,
}: {
  params: Promise<{ groupId: string }>;
}) {
  const { groupId } = await params;

  return <CreateMeetingView rawGroupId={groupId} />;
}
