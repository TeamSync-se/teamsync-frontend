import type { Metadata } from "next";
import { InvitationsView } from "@/features/groups/components/invitations-view";

export const metadata: Metadata = { title: "Lời mời" };

export default function InvitationsPage() {
  return <InvitationsView />;
}
