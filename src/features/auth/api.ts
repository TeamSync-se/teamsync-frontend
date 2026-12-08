import { apiFetch } from "@/lib/api-client";
import type {
  LoginInput,
  LoginResult,
  RegisterInput,
  UpdateProfileInput,
  User,
} from "./types";

export function register(input: RegisterInput): Promise<User> {
  return apiFetch<User>("/api/auth/register", {
    method: "POST",
    body: input,
    auth: false,
  });
}

export function login(input: LoginInput): Promise<LoginResult> {
  return apiFetch<LoginResult>("/api/auth/login", {
    method: "POST",
    body: input,
    auth: false,
  });
}

export function getCurrentUser(signal?: AbortSignal): Promise<User> {
  return apiFetch<User>("/api/users/me", { signal });
}

export function updateCurrentUser(input: UpdateProfileInput): Promise<User> {
  return apiFetch<User>("/api/users/me", {
    method: "PATCH",
    body: input,
  });
}
