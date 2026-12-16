import type { Metadata } from "next";
import { ResourcesListView } from "@/features/resources/components/resources-list-view";
import { ResourcesGroupNotFound } from "./resources-group-not-found";

export const metadata: Metadata = {
  title: "Tài nguyên",
};

export default async function GroupResourcesPage({
  params,
}: PageProps<"/groups/[groupId]/resources">) {
  const { groupId } = await params;
  return (
    <ResourcesListView
      rawGroupId={groupId}
      groupNotFound={<ResourcesGroupNotFound groupId={groupId} />}
    />
  );
}
