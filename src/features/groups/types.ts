/** Kiểu dữ liệu theo `docs/api/groups.md` của backend. */
export type GroupRole = "LEADER" | "MEMBER";

export type Group = {
  id: number;
  name: string;
  description: string | null;
  /** Vai trò của chính người đang đăng nhập trong nhóm. */
  myRole: GroupRole;
  memberCount: number;
  createdAt: string;
};

export type CreateGroupInput = {
  name: string;
  description: string;
};
