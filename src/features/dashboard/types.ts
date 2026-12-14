export type DashboardTaskStatus = "TODO" | "IN_PROGRESS" | "DONE";

export type DashboardMeetingStatus = "VOTING" | "CONFIRMED";

export type DashboardGroupOption = {
  id: number;
  name: string;
};

export type DashboardTaskItem = {
  id: number;
  groupId: number;
  groupName: string;
  title: string;
  description: string | null;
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
};

export type DashboardData = {
  selectedGroupId: number | null;
  groups: DashboardGroupOption[];
  assignedTasks: DashboardTaskItem[];
  upcomingDeadlines: DashboardTaskItem[];
  upcomingMeetings: DashboardMeetingItem[];
};

export type ParsedGroupParam =
  | { kind: "all" }
  | { kind: "valid"; groupId: number }
  | { kind: "invalid" };
