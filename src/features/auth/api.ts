import { apiFetch } from "@/lib/api-client";
import type { LoginInput, LoginResult, User } from "./types";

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
