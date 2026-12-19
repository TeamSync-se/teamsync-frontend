import type { Metadata } from "next";
import { MembersScreen } from "./members-screen";

export const metadata: Metadata = { title: "Thành viên nhóm" };

export default async function GroupMembersPage({
  params,
}: PageProps<"/groups/[groupId]/members">) {
  const { groupId } = await params;
  return <MembersScreen groupId={groupId} />;
}
