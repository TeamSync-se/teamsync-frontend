import type { Metadata } from "next";
import { RegisterForm } from "@/features/auth/components/register-form";

export const metadata: Metadata = { title: "Đăng ký" };

export default function RegisterPage() {
  return (
    <div className="flex flex-col gap-6">
      <div className="text-center">
        <h1 className="text-headline-lg">Tạo tài khoản</h1>
        <p className="mt-1 text-secondary-text">
          Nền tảng hỗ trợ làm việc nhóm trực tuyến hiệu quả
        </p>
      </div>
      <RegisterForm />
    </div>
  );
}
