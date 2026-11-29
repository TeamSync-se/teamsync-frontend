import type { Metadata } from "next";
import { GroupOverview } from "@/features/groups/components/group-overview";

export const metadata: Metadata = { title: "Tổng quan nhóm" };

export default async function GroupPage({ params }: PageProps<"/groups/[groupId]">) {
  const { groupId } = await params;
  return <GroupOverview groupId={groupId} />;
}
