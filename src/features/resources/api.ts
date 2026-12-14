import { apiFetch } from "@/lib/api-client";
import type { Page } from "@/lib/api-types";
import type {
  Resource,
  ResourceDownloadUrl,
  ResourceListQuery,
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
