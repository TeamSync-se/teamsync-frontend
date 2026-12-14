"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import {
  confirmMeeting,
  createMeeting,
  getGroupMeetings,
  getMeetingDetail,
  getMeetingMemberOptions,
  getMeetingViewerContext,
  getMeetingVotes,
  submitMeetingVotes,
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
import {
  clearMeetingAuthCookie,
  resolveSubmitVotesError,
} from "@/features/meetings/vote-errors";
import type {
  ConfirmMeetingInput,
  CreateMeetingInput,
  MeetingDetail,
  MeetingFilterStatus,
  MeetingVotesSummary,
  SubmitVotesInput,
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
  viewerContext: (groupId: number | null) =>
    [...meetingKeys.all, "viewer-context", groupId] as const,
  detail: (groupId: number | null, meetingId: number | null) =>
    [...meetingKeys.all, "detail", groupId, meetingId] as const,
  votes: (groupId: number | null, meetingId: number | null) =>
    [...meetingKeys.all, "votes", groupId, meetingId] as const,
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

/** Lấy thông tin người dùng hiện tại và vai trò trong nhóm cho màn hình chi tiết cuộc họp. */
export function useMeetingViewerContext(groupId: number | null) {
  return useQuery({
    queryKey: meetingKeys.viewerContext(groupId),
    queryFn: ({ signal }) => {
      if (groupId === null) {
        throw new Error("Mã nhóm không hợp lệ.");
      }
      return getMeetingViewerContext(groupId, { signal });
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

/** Lấy chi tiết cuộc họp thuộc nhóm. */
export function useMeetingDetail(
  groupId: number | null,
  meetingId: number | null,
) {
  return useQuery({
    queryKey: meetingKeys.detail(groupId, meetingId),
    queryFn: ({ signal }) => {
      if (groupId === null || meetingId === null) {
        throw new Error("Mã cuộc họp không hợp lệ.");
      }
      return getMeetingDetail(groupId, meetingId, { signal });
    },
    enabled: groupId !== null && meetingId !== null,
  });
}

/** Lấy tổng hợp bình chọn và lựa chọn hiện tại của người dùng trong cuộc họp. */
export function useMeetingVotes(
  groupId: number | null,
  meetingId: number | null,
) {
  return useQuery({
    queryKey: meetingKeys.votes(groupId, meetingId),
    queryFn: ({ signal }) => {
      if (groupId === null || meetingId === null) {
        throw new Error("Mã cuộc họp không hợp lệ.");
      }
      return getMeetingVotes(groupId, meetingId, { signal });
    },
    enabled: groupId !== null && meetingId !== null,
  });
}

/** Gửi, cập nhật hoặc hủy bình chọn khung giờ và làm mới tổng hợp bình chọn. */
export function useSubmitMeetingVotes(groupId: number, meetingId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: SubmitVotesInput) =>
      submitMeetingVotes(groupId, meetingId, input),
    onSuccess: (result) => {
      queryClient.setQueryData<MeetingVotesSummary>(
        meetingKeys.votes(groupId, meetingId),
        (prev) =>
          prev ? { ...prev, mySelectedSlotIds: result.selectedSlotIds } : prev,
      );
      void queryClient.invalidateQueries({
        queryKey: meetingKeys.votes(groupId, meetingId),
      });
      void queryClient.invalidateQueries({ queryKey: meetingKeys.all });
    },
  });
}

/** Chốt lịch họp chính thức và cập nhật cache chi tiết, bình chọn, danh sách cuộc họp. */
export function useConfirmMeeting(groupId: number, meetingId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: ConfirmMeetingInput) =>
      confirmMeeting(groupId, meetingId, input),
    onSuccess: (confirmed) => {
      queryClient.setQueryData<MeetingDetail>(
        meetingKeys.detail(groupId, meetingId),
        confirmed,
      );
      queryClient.setQueryData<MeetingVotesSummary>(
        meetingKeys.votes(groupId, meetingId),
        (prev) => (prev ? { ...prev, status: confirmed.status } : prev),
      );
      void queryClient.invalidateQueries({
        queryKey: meetingKeys.detail(groupId, meetingId),
      });
      void queryClient.invalidateQueries({
        queryKey: meetingKeys.votes(groupId, meetingId),
      });
      void queryClient.invalidateQueries({
        queryKey: [...meetingKeys.all, "list"],
      });
    },
  });
}

function areSameSlotIds(a: number[], b: number[]): boolean {
  if (a.length !== b.length) return false;
  const setB = new Set(b);
  return a.every((id) => setB.has(id));
}

/** Quản lý lựa chọn khung giờ, khôi phục và gửi bình chọn cho màn hình 5.3. */
export function useMeetingVoteForm(
  groupId: number,
  meetingId: number,
  votes: MeetingVotesSummary,
  onRefresh: () => void,
) {
  const router = useRouter();
  const submitMutation = useSubmitMeetingVotes(groupId, meetingId);
  const [draftSelectedIds, setDraftSelectedIds] = useState<number[] | null>(
    null,
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fieldErrorMessages, setFieldErrorMessages] = useState<string[]>([]);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const selectedIds = draftSelectedIds ?? votes.mySelectedSlotIds;
  const isDirty = !areSameSlotIds(selectedIds, votes.mySelectedSlotIds);
  const hasExistingVote = votes.mySelectedSlotIds.length > 0;

  const toggleSlot = (slotId: number) => {
    setErrorMessage(null);
    setFieldErrorMessages([]);
    setSuccessMessage(null);
    const next = selectedIds.includes(slotId)
      ? selectedIds.filter((id) => id !== slotId)
      : [...selectedIds, slotId];
    setDraftSelectedIds(next);
  };

  const resetSelection = () => {
    setDraftSelectedIds(null);
    setErrorMessage(null);
    setFieldErrorMessages([]);
    setSuccessMessage(null);
  };

  const submitVotes = async () => {
    setErrorMessage(null);
    setFieldErrorMessages([]);
    setSuccessMessage(null);
    const hadExistingVote = hasExistingVote;
    try {
      const result = await submitMutation.mutateAsync({
        selectedSlotIds: selectedIds,
      });
      setDraftSelectedIds(null);
      const count = result.selectedSlotIds.length;
      if (count === 0) {
        setSuccessMessage(
          hadExistingVote
            ? "Đã hủy toàn bộ bình chọn của bạn."
            : "Bạn chưa chọn khung giờ nào (0 khung giờ đã lưu).",
        );
      } else {
        setSuccessMessage(
          hadExistingVote
            ? `Đã cập nhật bình chọn cho ${count} khung giờ.`
            : `Đã lưu bình chọn cho ${count} khung giờ.`,
        );
      }
    } catch (error) {
      const resolved = resolveSubmitVotesError(error);
      if (resolved.redirectToLogin) {
        clearMeetingAuthCookie();
        router.replace("/login");
        return;
      }
      setErrorMessage(resolved.message);
      setFieldErrorMessages(resolved.fieldMessages);
      if (resolved.shouldRefetch) {
        onRefresh();
      }
    }
  };

  return {
    selectedIds,
    isDirty,
    hasExistingVote,
    isPending: submitMutation.isPending,
    errorMessage,
    fieldErrorMessages,
    successMessage,
    toggleSlot,
    resetSelection,
    submitVotes,
  };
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
