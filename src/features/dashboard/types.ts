import type { Page } from "@/lib/api-types";

export type DashboardTaskStatus = "TODO" | "IN_PROGRESS";

export type DashboardMeetingStatus = "VOTING" | "CONFIRMED";

export type DashboardGroupOption = {
  id: number;
  name: string;
};

export type DashboardTaskItem = {
  id: number;
  title: string;
  groupId: number;
  groupName: string;
  status: DashboardTaskStatus;
  dueDate: string;
};

export type DashboardMeetingItem = {
  id: number;
  groupId: number;
  groupName: string;
  title: string;
  status: DashboardMeetingStatus;
  confirmedStartTime: string | null;
  confirmedEndTime: string | null;
  externalLink: string | null;
  hasMyVote: boolean;
};

export type DashboardSectionList<T> = {
  items: T[];
  totalItems: number;
};

export type DashboardData = {
  tasks: Page<DashboardTaskItem>;
  upcomingDeadlines: DashboardSectionList<DashboardTaskItem>;
  upcomingMeetings: DashboardSectionList<DashboardMeetingItem>;
};

export type DashboardQuery = {
  groupId?: number | null;
  page?: number;
  size?: number;
};

export type ParsedGroupParam =
  | { kind: "all" }
  | { kind: "valid"; groupId: number }
  | { kind: "invalid" };
