import Link from "next/link";
import { Card } from "@/components/ui/card";
import { fileTypeLabel, formatFileSize, formatUploadedAt } from "../format";
import { ResourceDownloadButton } from "./resource-download-button";
import { ResourceFileIcon } from "./resource-file-icon";
import type { ResourceListProps } from "./resource-table";
import { UploaderLabel } from "./uploader-label";

/** Danh sách thẻ tài nguyên cho màn hình điện thoại từ 360px (`< md`). */
export function ResourceCardList({
  groupId,
  resources,
  currentUserId,
  onDownloadError,
}: ResourceListProps) {
  return (
    <ul className="flex flex-col gap-3 md:hidden">
      {resources.map((resource) => {
        const href = `/groups/${groupId}/resources/${resource.id}`;
        return (
          <li key={resource.id}>
            <Card className="flex flex-col gap-3 p-4">
              <div className="flex items-start gap-3">
                <ResourceFileIcon fileName={resource.fileName} />
                <div className="min-w-0 flex-1">
                  <Link
                    href={href}
                    className="font-medium wrap-anywhere text-primary-text hover:text-primary-container hover:underline"
                  >
                    {resource.fileName}
                  </Link>
                  <p className="text-label-sm text-secondary-text">
                    {fileTypeLabel(resource.fileName)}
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-2 text-body-md">
                <UploaderLabel
                  uploader={resource.uploader}
                  isCurrentUser={resource.uploader.id === currentUserId}
                />
                <p className="text-label-sm text-secondary-text">
                  {formatFileSize(resource.sizeBytes)} •{" "}
                  {formatUploadedAt(resource.createdAt)}
                </p>
              </div>

              <div className="flex items-center justify-end gap-1 border-t border-border pt-3">
                <Link
                  href={href}
                  className="inline-flex h-8 items-center rounded-md px-3 text-label-md text-primary-container transition-colors hover:bg-primary-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container/30"
                >
                  Chi tiết
                </Link>
                <ResourceDownloadButton
                  groupId={groupId}
                  resource={resource}
                  variant="icon"
                  onError={onDownloadError}
                />
              </div>
            </Card>
          </li>
        );
      })}
    </ul>
  );
}
