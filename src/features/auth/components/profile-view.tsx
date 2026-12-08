"use client";

import { ChevronRight, Pencil } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { errorMessage } from "@/lib/form-errors";
import { initials } from "@/lib/initials";
import { useCurrentUser } from "../hooks";

const JOIN_DATE_FORMATTER = new Intl.DateTimeFormat("vi-VN", {
  timeZone: "Asia/Ho_Chi_Minh",
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});

function formatJoinDate(isoDate: string): string {
  const date = new Date(isoDate);
  return Number.isNaN(date.getTime()) ? isoDate : JOIN_DATE_FORMATTER.format(date);
}

/** Màn hình 1.3 Thông tin cá nhân. */
export function ProfileView() {
  const { data: user, error, isPending, isFetching, refetch } = useCurrentUser();

  return (
    <div className="flex flex-col gap-margin">
      <nav
        aria-label="Đường dẫn"
        className="flex flex-wrap items-center gap-1.5 text-label-sm text-secondary-text"
      >
        <span>Cài đặt tài khoản</span>
        <ChevronRight className="size-3.5" aria-hidden="true" />
        <span className="text-primary-text">Thông tin cá nhân</span>
      </nav>

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-headline-lg">Thông tin cá nhân</h1>
          <p className="mt-1 text-secondary-text">
            Quản lý thông tin tài khoản và định danh thành viên trong hệ thống.
          </p>
        </div>
        <Link
          href="/profile/edit"
          className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-md border border-border bg-surface px-4 text-label-md text-primary-text transition-colors hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container/30"
        >
          <Pencil className="size-4" aria-hidden="true" />
          Chỉnh sửa thông tin
        </Link>
      </div>

      {isPending ? (
        <Card role="status" className="flex flex-col gap-6 animate-pulse">
          <span className="sr-only">Đang tải thông tin cá nhân</span>
          <div className="flex items-center gap-4">
            <div className="size-16 shrink-0 rounded-lg bg-surface-container-low" />
            <div className="flex flex-1 flex-col gap-2">
              <div className="h-6 w-48 max-w-full rounded-md bg-surface-container-low" />
              <div className="h-4 w-64 max-w-full rounded-md bg-surface-container-low" />
            </div>
          </div>
          <div className="border-t border-border pt-6">
            <div className="mb-4 h-4 w-40 rounded-md bg-surface-container-low" />
            <div className="grid gap-4 md:grid-cols-2">
              <div className="h-16 rounded-md bg-surface-container-low" />
              <div className="h-16 rounded-md bg-surface-container-low" />
              <div className="h-16 rounded-md bg-surface-container-low" />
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
        <Card className="flex flex-col gap-6">
          <div className="flex items-center gap-4">
            <div
              aria-hidden="true"
              className="flex size-16 shrink-0 items-center justify-center rounded-lg bg-primary-subtle text-headline-md text-primary-container"
            >
              {initials(user.fullName)}
            </div>
            <div className="min-w-0">
              <h2 className="truncate text-headline-md text-primary-text">
                {user.fullName}
              </h2>
              <p className="break-all text-body-md text-secondary-text">
                {user.email}
              </p>
            </div>
          </div>

          <div className="border-t border-border pt-6">
            <h3 className="mb-4 text-label-sm uppercase tracking-wider text-secondary-text">
              THÔNG TIN TÀI KHOẢN
            </h3>
            <dl className="grid gap-4 md:grid-cols-2">
              <div className="flex min-w-0 flex-col gap-1">
                <dt className="text-label-sm text-secondary-text">Họ và tên</dt>
                <dd className="rounded-md border border-border bg-background px-3 py-2.5 text-body-md text-primary-text break-words">
                  {user.fullName}
                </dd>
              </div>
              <div className="flex min-w-0 flex-col gap-1">
                <dt className="text-label-sm text-secondary-text">
                  Địa chỉ email
                </dt>
                <dd className="rounded-md border border-border bg-background px-3 py-2.5 text-body-md text-primary-text break-all">
                  {user.email}
                </dd>
              </div>
              <div className="flex min-w-0 flex-col gap-1">
                <dt className="text-label-sm text-secondary-text">
                  Ngày tham gia
                </dt>
                <dd className="rounded-md border border-border bg-background px-3 py-2.5 text-body-md text-primary-text">
                  {formatJoinDate(user.createdAt)}
                </dd>
              </div>
            </dl>
          </div>
        </Card>
      )}
    </div>
  );
}
