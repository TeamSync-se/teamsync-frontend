"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Check, ChevronRight, Lock } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { applyFieldErrors, errorMessage } from "@/lib/form-errors";
import { useCurrentUser, useUpdateCurrentUser } from "../hooks";
import { profileSchema } from "../schemas";
import type { UpdateProfileInput, User } from "../types";

const FIELDS = ["fullName"] as const;

function ProfileEditFields({ user }: { user: User }) {
  const router = useRouter();
  const updateProfile = useUpdateCurrentUser();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isDirty, isSubmitting },
  } = useForm<UpdateProfileInput>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      fullName: user.fullName,
    },
  });

  const pending = isSubmitting || updateProfile.isPending;

  const onSubmit = handleSubmit(async (values) => {
    try {
      await updateProfile.mutateAsync(values);
      router.push("/profile");
    } catch (error) {
      if (!applyFieldErrors(error, setError, FIELDS)) {
        setError("root", { message: errorMessage(error) });
      }
    }
  });

  return (
    <Card>
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
        <div className="flex flex-col gap-1">
          <Input
            id="fullName"
            label="Họ và tên *"
            autoComplete="name"
            aria-describedby={
              errors.fullName ? "fullName-error" : "fullName-hint"
            }
            error={errors.fullName?.message}
            {...register("fullName")}
          />
          {!errors.fullName && (
            <p id="fullName-hint" className="text-label-sm text-secondary-text">
              Họ tên sẽ được hiển thị cho các thành viên trong nhóm.
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1">
          <Input
            id="email"
            type="email"
            label="Địa chỉ email (tài khoản)"
            value={user.email}
            disabled
            readOnly
          />
          <p className="flex items-center gap-1.5 text-label-sm text-secondary-text">
            <Lock className="size-3.5 shrink-0" aria-hidden="true" />
            <span>Email tài khoản không thể tự thay đổi.</span>
          </p>
        </div>

        {errors.root && (
          <p
            role="alert"
            className="rounded-md bg-error-container p-3 text-on-error-container"
          >
            {errors.root.message}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
          <p className="text-label-sm text-secondary-text">
            Sau khi lưu, bạn sẽ quay lại màn hình Thông tin cá nhân.
          </p>
          <div className="flex items-center gap-2">
            <Link
              href="/profile"
              className="inline-flex h-10 items-center justify-center rounded-md border border-border bg-surface px-4 text-label-md text-primary-text transition-colors hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container/30"
            >
              Hủy
            </Link>
            <Button type="submit" disabled={!isDirty || pending}>
              <Check className="size-4" aria-hidden="true" />
              {pending ? "Đang lưu..." : "Lưu thay đổi"}
            </Button>
          </div>
        </div>
      </form>
    </Card>
  );
}

/** Màn hình 1.4 Chỉnh sửa thông tin cá nhân. */
export function ProfileEditForm() {
  const { data: user, error, isPending, isFetching, refetch } = useCurrentUser();

  return (
    <div className="flex flex-col gap-margin">
      <nav
        aria-label="Đường dẫn"
        className="flex flex-wrap items-center gap-1.5 text-label-sm text-secondary-text"
      >
        <Link href="/profile" className="hover:text-primary-text hover:underline">
          Thông tin cá nhân
        </Link>
        <ChevronRight className="size-3.5" aria-hidden="true" />
        <span className="text-primary-text">Chỉnh sửa</span>
      </nav>

      <div>
        <h1 className="text-headline-lg">Chỉnh sửa thông tin cá nhân</h1>
        <p className="mt-1 text-secondary-text">
          Cập nhật họ tên của bạn để hiển thị chính xác trong các hoạt động nhóm.
        </p>
      </div>

      {isPending ? (
        <Card role="status" className="flex flex-col gap-5 animate-pulse">
          <span className="sr-only">Đang tải thông tin cá nhân</span>
          <div className="flex flex-col gap-2">
            <div className="h-4 w-24 rounded-md bg-surface-container-low" />
            <div className="h-10 rounded-md bg-surface-container-low" />
            <div className="h-4 w-64 max-w-full rounded-md bg-surface-container-low" />
          </div>
          <div className="flex flex-col gap-2">
            <div className="h-4 w-44 rounded-md bg-surface-container-low" />
            <div className="h-10 rounded-md bg-surface-container-low" />
            <div className="h-4 w-56 max-w-full rounded-md bg-surface-container-low" />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
            <div className="h-4 w-64 max-w-full rounded-md bg-surface-container-low" />
            <div className="flex gap-2">
              <div className="h-10 w-16 rounded-md bg-surface-container-low" />
              <div className="h-10 w-32 rounded-md bg-surface-container-low" />
            </div>
          </div>
        </Card>
      ) : !user ? (
        <Card className="flex flex-col items-center gap-3 text-center">
          <p role="alert" className="text-error">
            {errorMessage(error)}
          </p>
          <Button
            variant="secondary"
            onClick={() => refetch()}
            disabled={isFetching}
          >
            Thử lại
          </Button>
        </Card>
      ) : (
        <ProfileEditFields user={user} />
      )}
    </div>
  );
}
