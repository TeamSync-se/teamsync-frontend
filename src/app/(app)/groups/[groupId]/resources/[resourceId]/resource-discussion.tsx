"use client";

import { ThreadPanel } from "@/features/chat/components/thread-panel";
import { useResource } from "@/features/resources/hooks";

type ResourceDiscussionProps = {
  groupId: number;
  resourceId: number;
  currentUserId: number;
  onNotFound: () => void;
};

/**
 * Khung thảo luận của tài nguyên, kèm tên tệp cho dòng chủ đề của bản tóm tắt AI. Khung chỉ
 * hiện sau khi màn chi tiết đã tải xong, nên `useResource` lấy dữ liệu từ cache, không gọi lại API.
 */
export function ResourceDiscussion({
  groupId,
  resourceId,
  currentUserId,
  onNotFound,
}: ResourceDiscussionProps) {
  const { data: resource } = useResource(groupId, resourceId);

  return (
    <ThreadPanel
      groupId={String(groupId)}
      targetType="RESOURCE"
      targetId={resourceId}
      summaryTitle={resource?.fileName ?? "Tài nguyên"}
      currentUserId={currentUserId}
      onNotFound={onNotFound}
    />
  );
}
