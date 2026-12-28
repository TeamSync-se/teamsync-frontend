"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useId, useState, type ReactNode } from "react";
import { useCurrentUser } from "@/lib/current-user";
import { errorMessage } from "@/lib/form-errors";
import { isGroupNotFoundError, isResourceNotFoundError, parsePositiveIntId } from "../format";
import { useResource } from "../hooks";
import { previewKindOf, useCanPreviewPdf } from "../preview";
import { ResourceInfoCard } from "./resource-info-card";
import { ResourcePreviewPanel } from "./resource-preview-panel";
import {
  ResourceDetailSkeleton,
  ResourceNotFound,
  ResourcesErrorState,
  ResourcesRefetchError,
} from "./resources-states";

const PAGE_CLASSES = "mx-auto flex w-full max-w-6xl flex-col gap-5";
const INVALID_RESOURCE_MESSAGE = "Không tìm thấy tài nguyên";

type ResourceDetailViewProps = {
  rawGroupId: string;
  rawResourceId: string;
  /** Hiện khi nhóm không còn hoặc `groupId` sai định dạng; tầng route truyền vào. */
  groupNotFound: ReactNode;
  /** Khung thảo luận cột phải (ghép ở tầng route). */
  discussion?: ReactNode;
};

/** Màn hình chi tiết tài nguyên (4.3 — `/groups/[groupId]/resources/[resourceId]`), phần thông tin tệp. */
export function ResourceDetailView({
  rawGroupId,
  rawResourceId,
  groupNotFound,
  discussion,
}: ResourceDetailViewProps) {
  const groupId = parsePositiveIntId(rawGroupId);
  const resourceId = parsePositiveIntId(rawResourceId);
  if (groupId === null) {
    return <div className={PAGE_CLASSES}>{groupNotFound}</div>;
  }
  return (
    <div className={PAGE_CLASSES}>
      <Link
        href={`/groups/${groupId}/resources`}
        className="inline-flex w-fit items-center gap-2 text-label-md text-secondary-text hover:text-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container/30"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Quay lại danh sách tài nguyên
      </Link>
      {resourceId === null ? (
        <ResourceNotFound groupId={groupId} message={INVALID_RESOURCE_MESSAGE} />
      ) : (
        <ResourceDetailContent
          key={`${groupId}-${resourceId}`}
          groupId={groupId}
          resourceId={resourceId}
          groupNotFound={groupNotFound}
          discussion={discussion}
        />
      )}
    </div>
  );
}

function ResourceDetailContent({
  groupId,
  resourceId,
  groupNotFound,
  discussion,
}: {
  groupId: number;
  resourceId: number;
  groupNotFound: ReactNode;
  discussion?: ReactNode;
}) {
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const previewPanelId = useId();
  const canPreviewPdf = useCanPreviewPdf();
  const resourceQuery = useResource(groupId, resourceId);
  const currentUserQuery = useCurrentUser();
  const { data: resource, error } = resourceQuery;

  if (resourceQuery.isPending) return <ResourceDetailSkeleton />;
  // Xét 404 trước dữ liệu: khi tải lại (ví dụ sau lần tải xuống báo 404) TanStack vẫn giữ
  // dữ liệu cũ. Hai lỗi 404 phân biệt bằng `detail`: nhóm không còn hay tài nguyên không có.
  if (isGroupNotFoundError(error)) return groupNotFound;
  if (isResourceNotFoundError(error)) {
    return <ResourceNotFound groupId={groupId} message={errorMessage(error)} />;
  }
  if (!resource) {
    return (
      <ResourcesErrorState
        message={errorMessage(error)}
        isRetrying={resourceQuery.isFetching}
        onRetry={() => void resourceQuery.refetch()}
      />
    );
  }

  const rawPreviewKind = previewKindOf(resource.contentType);
  const previewKind =
    rawPreviewKind === "image" || (rawPreviewKind === "pdf" && canPreviewPdf)
      ? rawPreviewKind
      : null;

  return (
    <>
      {/* Tải lại bị lỗi (không phải 404): TanStack giữ dữ liệu cũ nên nhánh `!resource` không bắt được. */}
      {resourceQuery.isRefetchError && (
        <ResourcesRefetchError
          title="Chưa tải lại được thông tin tài nguyên."
          message={errorMessage(error)}
          isRetrying={resourceQuery.isFetching}
          onRetry={() => void resourceQuery.refetch()}
        />
      )}
      <div className="grid gap-5 lg:grid-cols-5">
        <div className="flex min-w-0 flex-col gap-5 lg:col-span-3">
          <ResourceInfoCard
            groupId={groupId}
            resource={resource}
            currentUserId={currentUserQuery.data?.id ?? null}
            preview={
              previewKind
                ? {
                    isOpen: isPreviewOpen,
                    panelId: previewPanelId,
                    onToggle: () => setIsPreviewOpen((open) => !open),
                  }
                : undefined
            }
          />
          {previewKind && isPreviewOpen && (
            <ResourcePreviewPanel
              id={previewPanelId}
              groupId={groupId}
              resource={resource}
              kind={previewKind}
            />
          )}
        </div>
        {discussion && <div className="lg:col-span-2">{discussion}</div>}
      </div>
    </>
  );
}
