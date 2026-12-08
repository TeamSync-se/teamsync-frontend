"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { applyFieldErrors, errorMessage } from "@/lib/form-errors";
import { useUpdateGroup } from "../hooks";
import { updateGroupSchema } from "../schemas";
import type { Group, UpdateGroupInput } from "../types";

export function GroupInfoForm({ group }: { group: Group }) {
  const updateGroup = useUpdateGroup(String(group.id));
  const [saved, setSaved] = useState(false);

  const {
    register,
    handleSubmit,
    setError,
    reset,
    control,
    formState: { errors, isSubmitting },
  } = useForm<UpdateGroupInput>({
    resolver: zodResolver(updateGroupSchema),
    defaultValues: {
      name: group.name,
      description: group.description ?? "",
    },
  });

  const descriptionValue = useWatch({ control, name: "description" }) ?? "";

  const onSubmit = handleSubmit(async (values) => {
    setSaved(false);
    try {
      const updated = await updateGroup.mutateAsync(values);
      reset({
        name: updated.name,
        description: updated.description ?? "",
      });
      setSaved(true);
    } catch (error) {
      if (!applyFieldErrors(error, setError, ["name", "description"])) {
        setError("root", { message: errorMessage(error) });
      }
    }
  });

  return (
    <Card className="flex flex-col gap-4">
      <h2 className="text-headline-sm">Thông tin nhóm</h2>
      <form
        onSubmit={onSubmit}
        onChange={() => {
          if (saved) setSaved(false);
        }}
        noValidate
        className="flex flex-col gap-4"
      >
        {errors.root && (
          <p
            role="alert"
            className="rounded-md bg-error-container p-3 text-on-error-container"
          >
            {errors.root.message}
          </p>
        )}
        {saved && (
          <p
            role="status"
            className="rounded-md border border-primary-fixed-dim bg-primary-subtle p-3 text-primary-container"
          >
            Đã lưu thông tin nhóm.
          </p>
        )}
        <Input
          id="name"
          label="Tên nhóm *"
          placeholder="Nhập tên nhóm..."
          error={errors.name?.message}
          {...register("name")}
        />
        <div className="flex flex-col gap-1">
          <Textarea
            id="description"
            label="Mô tả nhóm"
            rows={4}
            placeholder="Nhập mô tả ngắn gọn về mục tiêu hoạt động của nhóm..."
            error={errors.description?.message}
            {...register("description")}
          />
          <p
            aria-live="polite"
            className="text-right text-label-sm text-secondary-text"
          >
            {descriptionValue.length}/500
          </p>
        </div>
        <div className="flex justify-end">
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Đang lưu..." : "Lưu thay đổi"}
          </Button>
        </div>
      </form>
    </Card>
  );
}
