import type { Metadata } from "next";
import { ChatScreen } from "./chat-screen";

export const metadata: Metadata = { title: "Nhắn tin" };

export default async function GroupChatPage({
  params,
}: PageProps<"/groups/[groupId]/chat">) {
  const { groupId } = await params;
  return <ChatScreen groupId={groupId} />;
}
