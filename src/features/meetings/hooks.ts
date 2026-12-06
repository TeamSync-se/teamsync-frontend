"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import {
  createMeeting,
  getGroupMeetings,
  getMeetingMemberOptions,
} from "@/features/meetings/api";
import {
  resolveCreateMeetingApiError,
  type CreateMeetingErrorState,
} from "@/features/meetings/create-meeting-errors";
import {
  createMeetingFormSchema,
  toCreateMeetingInput,
  type CreateMeetingFormValues,
} from "@/features/meetings/create-meeting-schema";
import { getVietnamDateOffset } from "@/features/meetings/format";
import type {
  CreateMeetingInput,
  MeetingFilterStatus,
} from "@/features/meetings/types";

export const MEETING_LIST_PAGE_SIZE = 20;

export const meetingKeys = {
  all: ["meetings"] as const,
  list: (
    groupId: number | null,
    status: MeetingFilterStatus | undefined,
    page: number,
    size: number,
  ) =>
    [
      ...meetingKeys.all,
      "list",
      groupId,
      status ?? "DEFAULT",
      page,
      size,
    ] as const,
  members: (groupId: number | null) =>
    [...meetingKeys.all, "members", groupId] as const,
};

export type UseGroupMeetingsParams = {
  status?: MeetingFilterStatus;
  page?: number;
  size?: number;
};

/** Lấy danh sách cuộc họp của nhóm theo bộ lọc và trang hiện tại. */
export function useGroupMeetings(
  groupId: number | null,
  {
    status,
    page = 0,
    size = MEETING_LIST_PAGE_SIZE,
  }: UseGroupMeetingsParams = {},
) {
  return useQuery({
    queryKey: meetingKeys.list(groupId, status, page, size),
    queryFn: ({ signal }) => {
      if (groupId === null) {
        throw new Error("Mã nhóm không hợp lệ.");
      }
      return getGroupMeetings(groupId, { status, page, size, signal });
    },
    enabled: groupId !== null,
  });
}

/** Lấy danh sách thành viên hiện tại trong nhóm để mời tham gia cuộc họp. */
export function useMeetingMemberOptions(groupId: number | null) {
  return useQuery({
    queryKey: meetingKeys.members(groupId),
    queryFn: ({ signal }) => {
      if (groupId === null) {
        throw new Error("Mã nhóm không hợp lệ.");
      }
      return getMeetingMemberOptions(groupId, { signal });
    },
    enabled: groupId !== null,
  });
}

/** Tạo cuộc họp mới và làm mới danh sách cuộc họp trong cache. */
export function useCreateMeeting(groupId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateMeetingInput) => createMeeting(groupId, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: meetingKeys.all });
    },
  });
}

const EMPTY_API_ERRORS: CreateMeetingErrorState = {
  formError: null,
  participantsError: null,
  timeSlotsError: null,
  redirectToLogin: false,
};

/** Quản lý toàn bộ state, validation và submit cho biểu mẫu tạo cuộc họp (màn hình 5.2). */
export function useCreateMeetingForm(groupId: number) {
  const router = useRouter();
  const [selectionMode, setSelectionMode] = useState<"all" | "custom">("all");
  const [customOtherIds, setCustomOtherIds] = useState<number[]>([]);
  const [apiErrors, setApiErrors] =
    useState<CreateMeetingErrorState>(EMPTY_API_ERRORS);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const membersQuery = useMeetingMemberOptions(groupId);
  const createMutation = useCreateMeeting(groupId);

  const [initialDefaults] = useState<CreateMeetingFormValues>(() => ({
    title: "",
    description: "",
    externalLink: "",
    timeSlots: [
      {
        date: getVietnamDateOffset(1),
        startTime: "09:00",
        endTime: "10:00",
      },
    ],
  }));

  const form = useForm<
    CreateMeetingFormValues,
    unknown,
    CreateMeetingFormValues
  >({
    resolver: zodResolver(createMeetingFormSchema),
    defaultValues: initialDefaults,
  });

  const members = membersQuery.data ?? [];
  const isMembersReady = membersQuery.isSuccess;
  const otherMemberIds = members
    .filter((m) => !m.isCurrentUser)
    .map((m) => m.id);
  const selectedOtherIds =
    selectionMode === "all"
      ? otherMemberIds
      : customOtherIds.filter((id) => otherMemberIds.includes(id));

  const isSubmitting = createMutation.isPending || successMessage !== null;

  const toggleMember = (memberId: number) => {
    const next = selectedOtherIds.includes(memberId)
      ? selectedOtherIds.filter((id) => id !== memberId)
      : [...selectedOtherIds, memberId];
    setSelectionMode("custom");
    setCustomOtherIds(next);
  };

  const toggleAllMembers = () => {
    if (selectedOtherIds.length === otherMemberIds.length) {
      setSelectionMode("custom");
      setCustomOtherIds([]);
      return;
    }
    setSelectionMode("all");
    setCustomOtherIds(otherMemberIds);
  };

  const onSubmit = form.handleSubmit(async (values) => {
    if (!isMembersReady) {
      setApiErrors({
        ...EMPTY_API_ERRORS,
        participantsError:
          "Chưa tải được danh sách thành viên nhóm. Vui lòng thử lại trước khi tạo cuộc họp.",
      });
      return;
    }

    setApiErrors(EMPTY_API_ERRORS);
    try {
      const created = await createMutation.mutateAsync(
        toCreateMeetingInput(values, selectedOtherIds),
      );
      setSuccessMessage(
        "Tạo cuộc họp thành công! Đang chuyển sang trang chi tiết...",
      );
      router.push(`/groups/${groupId}/meetings/${created.id}`);
    } catch (error) {
      const resolved = resolveCreateMeetingApiError(error, form.setError);
      if (resolved.redirectToLogin) {
        router.replace("/login");
        return;
      }
      setApiErrors(resolved);
    }
  });

  return {
    form,
    membersQuery,
    members,
    selectedOtherIds,
    isMembersReady,
    apiErrors,
    successMessage,
    isSubmitting,
    isPendingSubmit: createMutation.isPending,
    toggleMember,
    toggleAllMembers,
    onSubmit,
  };
}
