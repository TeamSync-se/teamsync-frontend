"use client";

import { CreateMeetingActions } from "@/features/meetings/components/create-meeting-actions";
import { MeetingGeneralFields } from "@/features/meetings/components/meeting-general-fields";
import { MeetingListError } from "@/features/meetings/components/meeting-list-error";
import { MeetingParticipantsField } from "@/features/meetings/components/meeting-participants-field";
import { MeetingTimeSlotsField } from "@/features/meetings/components/meeting-time-slots-field";
import { useCreateMeetingForm } from "@/features/meetings/hooks";
import { ApiError } from "@/lib/api-client";

type CreateMeetingFormProps = {
  groupId: number;
};

/** Biểu mẫu tạo cuộc họp và đề xuất khung giờ cho màn hình 5.2. */
export function CreateMeetingForm({ groupId }: CreateMeetingFormProps) {
  const {
    form: {
      control,
      register,
      getValues,
      formState: { errors },
    },
    membersQuery,
    members,
    selectedOtherIds,
    isMembersReady,
    apiErrors,
    successMessage,
    isSubmitting,
    isPendingSubmit,
    toggleMember,
    toggleAllMembers,
    onSubmit,
  } = useCreateMeetingForm(groupId);

  if (
    membersQuery.isError &&
    membersQuery.error instanceof ApiError &&
    membersQuery.error.code === "NOT_FOUND"
  ) {
    return (
      <MeetingListError
        title="Không thể tạo cuộc họp"
        message={membersQuery.error.message}
        isNotFound
        isRetrying={membersQuery.isFetching}
        onRetry={() => {
          void membersQuery.refetch();
        }}
      />
    );
  }

  const membersErrorMessage =
    membersQuery.error instanceof ApiError
      ? membersQuery.error.message
      : "Không tải được danh sách thành viên nhóm.";

  return (
    <form noValidate onSubmit={onSubmit} className="flex flex-col gap-6">
      <MeetingGeneralFields
        register={register}
        errors={errors}
        disabled={isSubmitting}
      />
      <MeetingParticipantsField
        members={members}
        selectedOtherIds={selectedOtherIds}
        isPending={membersQuery.isPending}
        isError={membersQuery.isError}
        isRetrying={membersQuery.isFetching}
        errorMessage={membersErrorMessage}
        serverError={apiErrors.participantsError}
        disabled={isSubmitting}
        onRetry={() => {
          void membersQuery.refetch();
        }}
        onToggleMember={toggleMember}
        onToggleAll={toggleAllMembers}
      />
      <MeetingTimeSlotsField
        control={control}
        register={register}
        getValues={getValues}
        errors={errors}
        serverError={apiErrors.timeSlotsError}
        disabled={isSubmitting}
      />
      <CreateMeetingActions
        groupId={groupId}
        formError={apiErrors.formError}
        successMessage={successMessage}
        isSubmitting={isSubmitting}
        isPendingSubmit={isPendingSubmit}
        submitDisabled={!isMembersReady}
      />
    </form>
  );
}
