"use client";

import { type ReactNode, useState } from "react";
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
  ResourcesListSkeleton,
  ResourcesRefetchError,
} from "./resources-states";
import { UploadResourceAction, type UploadNotice } from "./upload-resource-action";

const PAGE_CLASSES = "mx-auto flex w-full max-w-6xl flex-col gap-5";

type ResourcesListViewProps = {
  rawGroupId: string;
  /** Hiện khi nhóm không còn hoặc `groupId` sai định dạng; tầng route truyền vào. */
  groupNotFound: ReactNode;
};

/** Màn hình danh sách tài nguyên của nhóm (4.1 — `/groups/[groupId]/resources`). */
export function ResourcesListView({ rawGroupId, groupNotFound }: ResourcesListViewProps) {
  const groupId = parsePositiveIntId(rawGroupId);
  if (groupId === null) {
    return <div className={PAGE_CLASSES}>{groupNotFound}</div>;
  }
  return (
    <ResourcesListContent key={groupId} groupId={groupId} groupNotFound={groupNotFound} />
  );
}

function ResourcesListContent({
  groupId,
  groupNotFound,
}: {
  groupId: number;
  groupNotFound: ReactNode;
}) {
  const search = useResourceSearch();
  const resourcesQuery = useGroupResources(groupId, {
    page: search.page,
    size: RESOURCE_PAGE_SIZE,
    q: search.appliedQ || undefined,
  });
  const currentUserQuery = useCurrentUser();
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const [uploadNotice, setUploadNotice] = useState<UploadNotice | null>(null);

  const { error, data: pageData } = resourcesQuery;
  // Danh sách chỉ trả 404 khi nhóm không còn hoặc người dùng không còn là thành viên.
  const groupGone =
    resourcesQuery.isError &&
    error instanceof ApiError &&
    (error.status === 404 || error.status === 400);

  if (groupGone) {
    return <div className={PAGE_CLASSES}>{groupNotFound}</div>;
  }

  return (
    <div className={PAGE_CLASSES}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h1 className="text-headline-lg text-primary-text">Tài nguyên</h1>
          <p className="text-body-md text-secondary-text">
            Quản lý và truy cập các tệp tài liệu, tài nguyên dùng chung của nhóm.
          </p>
        </div>
        <UploadResourceAction
          groupId={groupId}
          onNotice={setUploadNotice}
          onUploaded={() => search.changeSearch("")}
        />
      </div>
      <ResourceSearchBar
        value={search.searchInput}
        onChange={search.changeSearch}
        totalItems={pageData?.totalItems ?? null}
      />
      {/* Tải lại cùng trang bị lỗi: TanStack giữ dữ liệu cũ nên nhánh `!pageData` bên dưới không bắt được. */}
      {resourcesQuery.isRefetchError && (
        <ResourcesRefetchError
          title="Chưa tải lại được danh sách tài nguyên."
          message={errorMessage(error)}
          isRetrying={resourcesQuery.isFetching}
          onRetry={() => void resourcesQuery.refetch()}
        />
      )}
      {uploadNotice?.tone === "success" && (
        <p
          role="status"
          className="rounded-md border border-primary-fixed-dim bg-primary-subtle p-3 wrap-anywhere text-primary-container"
        >
          {uploadNotice.message}
        </p>
      )}
      {uploadNotice?.tone === "error" && (
        <p role="alert" className="rounded-md bg-error-container p-3 text-on-error-container">
          {uploadNotice.message}
        </p>
      )}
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
