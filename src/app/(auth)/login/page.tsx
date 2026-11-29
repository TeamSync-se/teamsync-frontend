import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/features/auth/components/login-form";

export const metadata: Metadata = { title: "Đăng nhập" };

export default function LoginPage() {
  // `LoginForm` đọc query string nên cần ranh giới Suspense.
  return (
    <div className="flex flex-col gap-6">
      <p className="-mt-3 text-center text-secondary-text">
        Hệ thống hỗ trợ làm việc nhóm trực tuyến
      </p>
      <Suspense>
        <LoginForm />
      </Suspense>
    </div>
  );
}
