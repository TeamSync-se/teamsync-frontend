import { ApiError } from "@/lib/api-client";
import { errorMessage } from "@/lib/form-errors";
import type { GroupMember } from "./types";

export function filterMembers(members: GroupMember[], query: string): GroupMember[] {
  const keyword = query.trim().toLocaleLowerCase("vi");
  if (!keyword) return members;
  return members.filter(
    (member) =>
      member.fullName.toLocaleLowerCase("vi").includes(keyword) ||
      member.email.toLocaleLowerCase("vi").includes(keyword),
  );
}

export function isGroupNotFound(error: Error | null): boolean {
  return (
    error instanceof ApiError && (error.status === 404 || error.status === 400)
  );
}

/** `404` khi loại bỏ có hai nghĩa, phân biệt bằng `detail`: nhóm không còn, hay chỉ thành viên không còn. */
export function isGroupGoneOnRemove(error: unknown): boolean {
  return (
    error instanceof ApiError &&
    error.status === 404 &&
    error.message !== "Không tìm thấy thành viên"
  );
}

export function removeErrorMessage(error: unknown): string {
  if (error instanceof ApiError && error.status === 400) {
    return "Không thể thực hiện yêu cầu. Vui lòng thử lại.";
  }
  return errorMessage(error);
}
