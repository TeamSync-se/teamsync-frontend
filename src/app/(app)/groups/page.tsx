import type { Metadata } from "next";
import { GroupsView } from "@/features/groups/components/groups-view";

export const metadata: Metadata = { title: "Nhóm của tôi" };

export default function GroupsPage() {
  return <GroupsView />;
}
