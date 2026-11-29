import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/features/auth/components/login-form";

export const metadata: Metadata = { title: "Đăng nhập" };

export default function LoginPage() {
  // `LoginForm` đọc query string nên cần ranh giới Suspense.
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
