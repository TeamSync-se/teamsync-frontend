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

export type UpdateGroupInput = {
  name: string;
  description: string;
};

export type GroupMember = {
  userId: number;
  fullName: string;
  email: string;
  /** Vai trò của chính thành viên đó trong nhóm. */
  role: GroupRole;
  joinedAt: string;
};
