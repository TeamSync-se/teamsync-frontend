"use client";

import { useState } from "react";
import { ApiError } from "@/lib/api-client";
import { useCurrentUser } from "@/lib/current-user";
import { errorMessage } from "@/lib/form-errors";
import { parsePositiveIntId } from "../format";
import { RESOURCE_PAGE_SIZE, useGroupResources, useResourceSearch } from "../hooks";
import { ResourceCardList } from "./resource-card-list";
import { ResourcePagination } from "./resource-pagination";
import { ResourceSearchBar } from "./resource-search-bar";
import { ResourceTable } from "./resource-table";
import {
  ResourcesEmpty,
  ResourcesErrorState,
  ResourcesGroupNotFound,
  ResourcesListSkeleton,
} from "./resources-states";

const PAGE_CLASSES = "mx-auto flex w-full max-w-6xl flex-col gap-5";

/** Màn hình danh sách tài nguyên của nhóm (4.1 — `/groups/[groupId]/resources`). */
export function ResourcesListView({ rawGroupId }: { rawGroupId: string }) {
  const groupId = parsePositiveIntId(rawGroupId);
  if (groupId === null) {
    return (
      <div className={PAGE_CLASSES}>
        <ResourcesGroupNotFound groupId={null} />
      </div>
    );
  }
  return <ResourcesListContent key={groupId} groupId={groupId} />;
}

function ResourcesListContent({ groupId }: { groupId: number }) {
  const search = useResourceSearch();
  const resourcesQuery = useGroupResources(groupId, {
    page: search.page,
    size: RESOURCE_PAGE_SIZE,
    q: search.appliedQ || undefined,
  });
  const currentUserQuery = useCurrentUser();
  const [downloadError, setDownloadError] = useState<string | null>(null);

  const { error, data: pageData } = resourcesQuery;
  // Danh sách chỉ trả 404 khi nhóm không còn hoặc người dùng không còn là thành viên.
  const groupNotFound =
    resourcesQuery.isError &&
    error instanceof ApiError &&
    (error.status === 404 || error.status === 400);

  if (groupNotFound) {
    return (
      <div className={PAGE_CLASSES}>
        <ResourcesGroupNotFound groupId={groupId} />
      </div>
    );
  }

  return (
    <div className={PAGE_CLASSES}>
      <div className="flex flex-col gap-1">
        <h1 className="text-headline-lg text-primary-text">Tài nguyên</h1>
        <p className="text-body-md text-secondary-text">
          Quản lý và truy cập các tệp tài liệu, tài nguyên dùng chung của nhóm.
        </p>
      </div>
      <ResourceSearchBar
        value={search.searchInput}
        onChange={search.changeSearch}
        totalItems={pageData?.totalItems ?? null}
      />
      {downloadError && (
        <p role="alert" className="rounded-md bg-error-container p-3 text-on-error-container">
          {downloadError}
        </p>
      )}
      {resourcesQuery.isPending ? (
        <ResourcesListSkeleton />
      ) : !pageData ? (
        <ResourcesErrorState
          message={errorMessage(error)}
          isRetrying={resourcesQuery.isFetching}
          onRetry={() => void resourcesQuery.refetch()}
        />
      ) : pageData.items.length === 0 ? (
        <ResourcesEmpty query={search.appliedQ} />
      ) : (
        <div className="flex flex-col gap-4">
          <ResourceTable
            groupId={groupId}
            resources={pageData.items}
            currentUserId={currentUserQuery.data?.id ?? null}
            onDownloadError={setDownloadError}
          />
          <ResourceCardList
            groupId={groupId}
            resources={pageData.items}
            currentUserId={currentUserQuery.data?.id ?? null}
            onDownloadError={setDownloadError}
          />
          <ResourcePagination
            page={pageData.page}
            totalPages={pageData.totalPages}
            isFetching={resourcesQuery.isFetching}
            onPageChange={search.setPage}
          />
        </div>
      )}
    </div>
  );
}
