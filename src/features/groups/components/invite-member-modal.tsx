"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Info, Send } from "lucide-react";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { ApiError } from "@/lib/api-client";
import { applyFieldErrors, errorMessage } from "@/lib/form-errors";
import { useInviteMember } from "../hooks";
import { inviteMemberSchema } from "../schemas";
import type { InviteMemberInput } from "../types";

const FORM_ID = "invite-member-form";

type InviteMemberModalProps = {
  groupId: string;
  groupName: string;
  open: boolean;
  onClose: () => void;
  onInvited: (email: string) => void;
};

/** Màn hình 2.4 Modal mời thành viên vào nhóm bằng email. */
export function InviteMemberModal({
  groupId,
  groupName,
  open,
  onClose,
  onInvited,
}: InviteMemberModalProps) {
  const inviteMember = useInviteMember(groupId);
  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<InviteMemberInput>({
    resolver: zodResolver(inviteMemberSchema),
    defaultValues: { email: "" },
  });

  useEffect(() => {
    if (open) {
      reset();
    }
  }, [open, reset]);

  const close = () => {
    reset();
    onClose();
  };

  const onSubmit = handleSubmit(async (values) => {
    try {
      const invitation = await inviteMember.mutateAsync(values);
      close();
      onInvited(invitation.inviteeEmail);
    } catch (error) {
      if (applyFieldErrors(error, setError, ["email"])) return;
      if (
        error instanceof ApiError &&
        (error.code === "ALREADY_MEMBER" ||
          error.code === "INVITATION_ALREADY_PENDING")
      ) {
        setError("email", { type: "server", message: error.message });
        return;
      }
      setError("root", { message: errorMessage(error) });
    }
  });

  return (
    <Modal
      open={open}
      onClose={close}
      title="Mời thành viên"
      actions={
        <>
          <Button variant="secondary" onClick={close} disabled={isSubmitting}>
            Hủy
          </Button>
          <Button type="submit" form={FORM_ID} disabled={isSubmitting}>
            <Send className="size-4" aria-hidden="true" />
            {isSubmitting ? "Đang gửi..." : "Gửi lời mời"}
          </Button>
        </>
      }
    >
      <form id={FORM_ID} onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
        <p className="text-body-md text-secondary-text">
          Mời thành viên tham gia nhóm:{" "}
          <span className="font-medium text-primary-text break-words">
            {groupName}
          </span>
        </p>
        {errors.root && (
          <p
            role="alert"
            className="rounded-md bg-error-container p-3 text-on-error-container"
          >
            {errors.root.message}
          </p>
        )}
        <Input
          id="invite-email"
          type="email"
          label="Địa chỉ Email *"
          placeholder="Nhập địa chỉ email thành viên cần mời..."
          error={errors.email?.message}
          {...register("email")}
        />
        <div className="flex items-start gap-2 rounded-md border border-border bg-surface-container-low p-3 text-body-md text-secondary-text">
          <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <p>Người được mời sẽ thấy lời mời ở mục Lời mời sau khi đăng nhập.</p>
        </div>
      </form>
    </Modal>
  );
}
