import Link from "next/link";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from "@/components/ui/table";
import { fileTypeLabel, formatFileSize, formatUploadedAt } from "../format";
import type { Resource } from "../types";
import { ResourceDownloadButton } from "./resource-download-button";
import { ResourceFileIcon } from "./resource-file-icon";
import { UploaderLabel } from "./uploader-label";

export type ResourceListProps = {
  groupId: number;
  resources: Resource[];
  currentUserId: number | null;
  onDownloadError: (message: string | null) => void;
};

/** Bảng tài nguyên cho màn hình từ `md` trở lên (prototype 4.1). */
export function ResourceTable({
  groupId,
  resources,
  currentUserId,
  onDownloadError,
}: ResourceListProps) {
  return (
    <div className="hidden md:block">
      <Table>
        <TableHead>
          <TableRow>
            <TableHeaderCell>Tên tệp</TableHeaderCell>
            <TableHeaderCell>Loại tệp</TableHeaderCell>
            <TableHeaderCell>Người tải lên</TableHeaderCell>
            <TableHeaderCell>Kích thước / Thời gian</TableHeaderCell>
            <TableHeaderCell className="text-right">Thao tác</TableHeaderCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {resources.map((resource) => {
            const href = `/groups/${groupId}/resources/${resource.id}`;
            return (
              <TableRow key={resource.id} className="hover:bg-background/60">
                <TableCell className="max-w-xs">
                  <div className="flex items-center gap-3">
                    <ResourceFileIcon fileName={resource.fileName} />
                    <Link
                      href={href}
                      className="min-w-0 font-medium wrap-anywhere text-primary-text hover:text-primary-container hover:underline"
                    >
                      {resource.fileName}
                    </Link>
                  </div>
                </TableCell>
                <TableCell className="whitespace-nowrap text-secondary-text">
                  {fileTypeLabel(resource.fileName)}
                </TableCell>
                <TableCell className="max-w-56">
                  <UploaderLabel
                    uploader={resource.uploader}
                    isCurrentUser={resource.uploader.id === currentUserId}
                  />
                </TableCell>
                <TableCell className="whitespace-nowrap text-secondary-text">
                  {formatFileSize(resource.sizeBytes)} •{" "}
                  {formatUploadedAt(resource.createdAt)}
                </TableCell>
                <TableCell className="whitespace-nowrap text-right">
                  <div className="inline-flex items-center gap-1">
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
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
