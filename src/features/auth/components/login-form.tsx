"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { applyFieldErrors, errorMessage } from "@/lib/form-errors";
import { clearSession, safeNextPath, saveSession } from "@/lib/session";
import { getCurrentUser, login } from "../api";
import { loginSchema } from "../schemas";
import type { LoginInput } from "../types";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = handleSubmit(async (values) => {
    try {
      const result = await login(values);
      saveSession(result.accessToken, result.expiresAt);
      // Xác nhận token dùng được trước khi rời trang đăng nhập.
      await getCurrentUser();
      router.replace(safeNextPath(searchParams.get("next")));
    } catch (error) {
      // Không để lại phiên dở dang, nếu không proxy sẽ coi là đã đăng nhập.
      clearSession();
      if (!applyFieldErrors(error, setError, ["email", "password"])) {
        setError("root", { message: errorMessage(error) });
      }
    }
  });

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      <h1 className="text-headline-lg">Đăng nhập</h1>
      {searchParams.has("registered") && !errors.root && (
        <p
          role="status"
          className="rounded-md bg-primary-subtle p-3 text-primary-container"
        >
          Đăng ký thành công. Mời bạn đăng nhập.
        </p>
      )}
      {errors.root && (
        <p
          role="alert"
          className="rounded-md bg-error-container p-3 text-on-error-container"
        >
          {errors.root.message}
        </p>
      )}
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
        autoComplete="current-password"
        placeholder="••••••••"
        error={errors.password?.message}
        {...register("password")}
      />
      <Button type="submit" disabled={isSubmitting} className="mt-2 w-full">
        {isSubmitting ? "Đang đăng nhập..." : "Đăng nhập"}
      </Button>
      <p className="text-center text-secondary-text">
        Chưa có tài khoản?{" "}
        <Link
          href="/register"
          className="text-label-md text-primary-container hover:underline"
        >
          Đăng ký
        </Link>
      </p>
    </form>
  );
}
