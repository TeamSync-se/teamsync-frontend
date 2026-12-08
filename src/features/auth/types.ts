/** Kiểu dữ liệu theo `docs/api/auth.md` của backend. */
export type User = {
  id: number;
  fullName: string;
  email: string;
  createdAt: string;
};

export type LoginInput = {
  email: string;
  password: string;
};

export type LoginResult = {
  accessToken: string;
  tokenType: string;
  expiresAt: string;
};

export type RegisterInput = {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
};

export type UpdateProfileInput = {
  fullName: string;
};
