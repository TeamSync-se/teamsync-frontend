import type { Metadata } from "next";
import { GroupMembersView } from "@/features/groups/components/group-members-view";

export const metadata: Metadata = { title: "Thành viên nhóm" };

export default async function GroupMembersPage({
  params,
}: PageProps<"/groups/[groupId]/members">) {
  const { groupId } = await params;
  return <GroupMembersView groupId={groupId} />;
}
