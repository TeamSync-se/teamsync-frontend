import type { Metadata } from "next";
import { GroupOverview } from "@/features/groups/components/group-overview";

export const metadata: Metadata = { title: "Tổng quan nhóm" };

export default async function GroupPage({
  params,
  searchParams,
}: PageProps<"/groups/[groupId]">) {
  const { groupId } = await params;
  const { transferred } = await searchParams;
  return <GroupOverview groupId={groupId} transferred={transferred === "1"} />;
}
