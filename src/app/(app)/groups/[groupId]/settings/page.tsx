import type { Metadata } from "next";
import { GroupSettings } from "@/features/groups/components/group-settings";

export const metadata: Metadata = { title: "Quản lý nhóm" };

export default async function GroupSettingsPage({
  params,
}: PageProps<"/groups/[groupId]/settings">) {
  const { groupId } = await params;
  return <GroupSettings groupId={groupId} />;
}
