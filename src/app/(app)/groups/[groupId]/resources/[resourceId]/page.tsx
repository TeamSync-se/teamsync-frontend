import type { Metadata } from "next";
import { ResourceDetailView } from "@/features/resources/components/resource-detail-view";
import { ResourcesGroupNotFound } from "../resources-group-not-found";

export const metadata: Metadata = {
  title: "Chi tiết tài nguyên",
};

export default async function GroupResourceDetailPage({
  params,
}: PageProps<"/groups/[groupId]/resources/[resourceId]">) {
  const { groupId, resourceId } = await params;
  return (
    <ResourceDetailView
      rawGroupId={groupId}
      rawResourceId={resourceId}
      groupNotFound={<ResourcesGroupNotFound groupId={groupId} />}
    />
  );
}
