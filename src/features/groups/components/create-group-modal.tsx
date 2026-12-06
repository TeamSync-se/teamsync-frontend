"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Textarea } from "@/components/ui/textarea";
import { applyFieldErrors, errorMessage } from "@/lib/form-errors";
import { useCreateGroup } from "../hooks";
import { createGroupSchema } from "../schemas";
import type { CreateGroupInput } from "../types";

const FORM_ID = "create-group-form";

type CreateGroupModalProps = {
  open: boolean;
  onClose: () => void;
};

export function CreateGroupModal({ open, onClose }: CreateGroupModalProps) {
  const router = useRouter();
  const createGroup = useCreateGroup();
  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CreateGroupInput>({
    resolver: zodResolver(createGroupSchema),
    defaultValues: { name: "", description: "" },
  });

  const close = () => {
    reset();
    onClose();
  };

  const onSubmit = handleSubmit(async (values) => {
    try {
      const group = await createGroup.mutateAsync(values);
      close();
      router.push(`/groups/${group.id}`);
    } catch (error) {
      if (!applyFieldErrors(error, setError, ["name", "description"])) {
        setError("root", { message: errorMessage(error) });
      }
    }
  });

  return (
    <Modal
      open={open}
      onClose={close}
      title="Tạo nhóm mới"
      actions={
        <>
          <Button variant="secondary" onClick={close}>
            Hủy
          </Button>
          <Button type="submit" form={FORM_ID} disabled={isSubmitting}>
            {isSubmitting ? "Đang tạo..." : "Tạo nhóm"}
          </Button>
        </>
      }
    >
      <form id={FORM_ID} onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
        {errors.root && (
          <p
            role="alert"
            className="rounded-md bg-error-container p-3 text-on-error-container"
          >
            {errors.root.message}
          </p>
        )}
        <Input
          id="name"
          label="Tên nhóm *"
          placeholder="Nhập tên nhóm..."
          error={errors.name?.message}
          {...register("name")}
        />
        <Textarea
          id="description"
          label="Mô tả nhóm"
          rows={4}
          placeholder="Nhập mô tả ngắn gọn về mục tiêu hoạt động của nhóm..."
          error={errors.description?.message}
          {...register("description")}
        />
      </form>
    </Modal>
  );
}
