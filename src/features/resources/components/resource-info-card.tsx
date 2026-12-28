"use client";

import { Eye, EyeOff } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { fileKindLabel, fileKindOf, formatFileSize, formatUploadedDateTime } from "../format";
import type { Resource } from "../types";
import { ResourceDownloadButton } from "./resource-download-button";
import { ResourceFileIcon } from "./resource-file-icon";
import { UploaderLabel } from "./uploader-label";

type ResourceInfoCardProps = {
  groupId: number;
  resource: Resource;
  currentUserId: number | null;
  preview?: {
    isOpen: boolean;
    panelId: string;
    onToggle: () => void;
  };
};

/** Khung thông tin tài nguyên bên trái màn hình 4.3. */
export function ResourceInfoCard({
  groupId,
  resource,
  currentUserId,
  preview,
}: ResourceInfoCardProps) {
  const [downloadError, setDownloadError] = useState<string | null>(null);

  return (
    <Card className="flex flex-col gap-5">
      <div className="flex items-start gap-4">
        <ResourceFileIcon fileName={resource.fileName} size="lg" />
        <div className="flex min-w-0 flex-col gap-2">
          <h1 className="text-headline-md wrap-anywhere text-primary-text">{resource.fileName}</h1>
          <div>
            <Badge tone={fileKindOf(resource.fileName) === "pdf" ? "error" : "info"}>
              {fileKindLabel(resource.fileName)}
            </Badge>
          </div>
        </div>
      </div>

      {resource.description && (
        <p className="whitespace-pre-line wrap-anywhere text-body-md text-primary-text">
          {resource.description}
        </p>
      )}

      <dl className="grid gap-4 rounded-lg bg-surface-container-low p-4 sm:grid-cols-2">
        <InfoItem label="Người tải lên">
          <UploaderLabel
            uploader={resource.uploader}
            isCurrentUser={resource.uploader.id === currentUserId}
          />
        </InfoItem>
        <InfoItem label="Ngày tải lên">{formatUploadedDateTime(resource.createdAt)}</InfoItem>
        <InfoItem label="Kích thước tệp">{formatFileSize(resource.sizeBytes)}</InfoItem>
        <InfoItem label="Định dạng MIME">
          <span className="wrap-anywhere">{resource.contentType}</span>
        </InfoItem>
        <InfoItem label="Mã ID">{resource.id}</InfoItem>
      </dl>

      {downloadError && (
        <p role="alert" className="rounded-md bg-error-container p-3 text-on-error-container">
          {downloadError}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <ResourceDownloadButton
          groupId={groupId}
          resource={resource}
          variant="full"
          onError={setDownloadError}
        />
        {preview && (
          <Button
            variant="secondary"
            onClick={preview.onToggle}
            aria-expanded={preview.isOpen}
            aria-controls={preview.isOpen ? preview.panelId : undefined}
          >
            {preview.isOpen ? (
              <EyeOff className="size-4" aria-hidden="true" />
            ) : (
              <Eye className="size-4" aria-hidden="true" />
            )}
            {preview.isOpen ? "Đóng xem trước" : "Xem trước nhanh"}
          </Button>
        )}
      </div>
    </Card>
  );
}

function InfoItem({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <dt className="text-label-sm text-secondary-text">{label}</dt>
      <dd className="text-body-md text-primary-text">{children}</dd>
    </div>
  );
}
