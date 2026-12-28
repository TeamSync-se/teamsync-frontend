import { apiFetch } from "@/lib/api-client";
import type { Page } from "@/lib/api-types";
import type {
  Resource,
  ResourceDownloadUrl,
  ResourceGroup,
  ResourceListQuery,
  ResourcePreviewUrl,
  UploadResourceInput,
} from "./types";

function resourcesPath(groupId: number): string {
  return `/api/groups/${groupId}/resources`;
}

export function getGroupResources(
  groupId: number,
  { page, size, q }: ResourceListQuery,
  signal?: AbortSignal,
): Promise<Page<Resource>> {
  return apiFetch<Page<Resource>>(resourcesPath(groupId), {
    query: { page, size, q },
    signal,
  });
}

export function getResource(
  groupId: number,
  resourceId: number,
  signal?: AbortSignal,
): Promise<Resource> {
  return apiFetch<Resource>(`${resourcesPath(groupId)}/${resourceId}`, {
    signal,
  });
}

/** Mỗi lần bấm "Tải xuống" gọi lại: URL hết hạn sau 5 phút, không lưu để dùng sau. */
export function getResourceDownloadUrl(
  groupId: number,
  resourceId: number,
): Promise<ResourceDownloadUrl> {
  return apiFetch<ResourceDownloadUrl>(
    `${resourcesPath(groupId)}/${resourceId}/download-url`,
  );
}

/** Xin URL xem trước (chỉ gọi khi người dùng mở khung xem trước). */
export function getResourcePreviewUrl(
  groupId: number,
  resourceId: number,
  signal?: AbortSignal,
): Promise<ResourcePreviewUrl> {
  return apiFetch<ResourcePreviewUrl>(
    `${resourcesPath(groupId)}/${resourceId}/preview-url`,
    { signal },
  );
}

/**
 * Gửi `multipart/form-data` gồm `file` và `description` (đã bỏ khoảng trắng hai đầu,
 * không gửi khi trống); `apiFetch` để trình duyệt tự đặt `Content-Type`.
 */
export function uploadResource(
  groupId: number,
  { file, description }: UploadResourceInput,
): Promise<Resource> {
  const formData = new FormData();
  formData.append("file", file);
  const trimmed = description.trim();
  if (trimmed !== "") formData.append("description", trimmed);
  return apiFetch<Resource>(resourcesPath(groupId), {
    method: "POST",
    body: formData,
  });
}

/** Tên nhóm cho dòng "Không gian làm việc" của màn 4.2. */
export function getResourceGroup(
  groupId: number,
  signal?: AbortSignal,
): Promise<ResourceGroup> {
  return apiFetch<ResourceGroup>(`/api/groups/${groupId}`, { signal });
}
