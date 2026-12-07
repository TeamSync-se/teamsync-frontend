"use client";

import type { FieldError, UseFormRegisterReturn } from "react-hook-form";
import { Button } from "@/components/ui/button";
import type { TaskMemberOption } from "@/features/tasks/types";
import { errorMessage } from "@/lib/form-errors";

type TaskAssigneeFieldProps = {
  registration: UseFormRegisterReturn<"assigneeId">;
  options: TaskMemberOption[];
  disabled: boolean;
  isFetching: boolean;
  isSuccess: boolean;
  isError: boolean;
  isReloading: boolean;
  loadError: unknown;
  fieldError?: FieldError;
  disableReload: boolean;
  onReload: () => void;
};

/** Trường chọn thành viên phụ trách kèm trạng thái tải, rỗng, lỗi và tải lại cho modal 6.3. */
export function TaskAssigneeField({
  registration,
  options,
  disabled,
  isFetching,
  isSuccess,
  isError,
  isReloading,
  loadError,
  fieldError,
  disableReload,
  onReload,
}: TaskAssigneeFieldProps) {
  const showReloadButton =
    isError || fieldError?.type === "server" || isReloading;

  return (
    <div className="flex flex-col gap-1">
      <label
        htmlFor="task-assignee"
        className="text-label-md text-primary-text"
      >
        Người phụ trách *
      </label>
      <select
        id="task-assignee"
        disabled={disabled}
        aria-invalid={fieldError ? true : undefined}
        aria-describedby={fieldError ? "task-assignee-error" : undefined}
        className={`h-10 min-w-0 rounded-md border bg-surface px-3 text-body-md text-primary-text focus:outline-none focus:ring-2 focus:ring-primary-container/30 disabled:bg-background ${
          fieldError
            ? "border-error"
            : "border-border focus:border-primary-container"
        }`}
        {...registration}
      >
        <option value="">
          {isFetching ? "Đang tải thành viên..." : "Chọn thành viên phụ trách"}
        </option>
        {options.map((person) => (
          <option key={person.id} value={String(person.id)}>
            {person.fullName}
          </option>
        ))}
      </select>
      {fieldError && (
        <p id="task-assignee-error" className="text-label-sm text-error">
          {fieldError.message}
        </p>
      )}
      {!isFetching && isSuccess && options.length === 0 && (
        <p className="text-label-sm text-secondary-text">
          Nhóm chưa có thành viên để phân công.
        </p>
      )}
      {isError && (
        <p role="alert" className="text-label-sm text-error">
          {errorMessage(loadError)}
        </p>
      )}
      {showReloadButton && (
        <Button
          variant="secondary"
          disabled={disableReload || isFetching}
          className="mt-1 w-fit"
          onClick={onReload}
        >
          {isFetching ? "Đang tải lại..." : "Tải lại thành viên"}
        </Button>
      )}
    </div>
  );
}
