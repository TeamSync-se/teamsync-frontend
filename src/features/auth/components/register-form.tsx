"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { ApiError } from "@/lib/api-client";
import { applyFieldErrors, errorMessage } from "@/lib/form-errors";
import { register as registerAccount } from "../api";
import { registerSchema } from "../schemas";
import type { RegisterInput } from "../types";

const FIELDS = ["fullName", "email", "password", "confirmPassword"] as const;

export function RegisterForm() {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    try {
      await registerAccount(values);
      router.replace("/login?registered=1");
    } catch (error) {
      if (error instanceof ApiError && error.code === "EMAIL_ALREADY_EXISTS") {
        setError("email", { message: error.message });
      } else if (!applyFieldErrors(error, setError, FIELDS)) {
        setError("root", { message: errorMessage(error) });
      }
    }
  });

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      {errors.root && (
        <p
          role="alert"
          className="rounded-md bg-error-container p-3 text-on-error-container"
        >
          {errors.root.message}
        </p>
      )}
      <Input
        id="fullName"
        label="Họ và tên"
        autoComplete="name"
        placeholder="Nguyễn Văn A"
        error={errors.fullName?.message}
        {...register("fullName")}
      />
      <Input
        id="email"
        type="email"
        label="Email"
        autoComplete="email"
        placeholder="sinhvien@fit.hcmus.edu.vn"
        error={errors.email?.message}
        {...register("email")}
      />
      <PasswordInput
        id="password"
        label="Mật khẩu"
        autoComplete="new-password"
        placeholder="Nhập mật khẩu (tối thiểu 8 ký tự)"
        error={errors.password?.message}
        {...register("password")}
      />
      <PasswordInput
        id="confirmPassword"
        label="Xác nhận mật khẩu"
        autoComplete="new-password"
        placeholder="Nhập lại mật khẩu"
        error={errors.confirmPassword?.message}
        {...register("confirmPassword")}
      />
      <Button type="submit" disabled={isSubmitting} className="mt-2 w-full">
        {isSubmitting ? "Đang đăng ký..." : "Đăng ký"}
      </Button>
      <p className="border-t border-border pt-4 text-center text-secondary-text">
        Đã có tài khoản?{" "}
        <Link
          href="/login"
          className="text-label-md text-primary-container hover:underline"
        >
          Đăng nhập
        </Link>
      </p>
    </form>
  );
}
