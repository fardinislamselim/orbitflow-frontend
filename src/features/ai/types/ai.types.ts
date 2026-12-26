import type { TaskPriority } from "@/features/tasks/types/tasks.types";

export interface DraftSubtaskItem {
  title: string;
}

export interface DraftTaskItem {
  title: string;
  description: string;
  priority: TaskPriority;
  estimatedHours?: number;
  subtasks: DraftSubtaskItem[];
}

export interface DecomposeBriefPayload {
  projectId: string;
  rawBrief: string;
}

export interface DecomposeBriefResponse {
  draftTasks: DraftTaskItem[];
  fromCache: boolean;
}

export interface CommitDraftTasksPayload {
  projectId: string;
  tasks: DraftTaskItem[];
}

export interface CommitDraftTasksResponse {
  createdCount: number;
  tasks: Array<{
    id: string;
    projectId: string;
    title: string;
    status: string;
    priority: TaskPriority;
    position: number;
  }>;
}

export interface AiUsageSummary {
  planName: "FREE" | "PRO";
  limitTokens: number;
  usedTokens: number;
  remainingTokens: number;
  usagePercent: number;
  resetDate: string;
  breakdown: {
    BRIEF_TO_TASKS: number;
    WEEKLY_REPORT: number;
  };
}

export type WeeklyReportStatus = "DRAFT" | "APPROVED" | "SENT";

export interface WeeklyReportAuthor {
  id: string;
  name: string;
  email: string;
}

export interface WeeklyProgressReport {
  id: string;
  organizationId: string;
  projectId: string;
  periodStart: string;
  periodEnd: string;
  title: string;
  summary: string;
  completedHighlights: string[];
  inProgressItems: string[];
  nextSteps: string[];
  blockersForClient: string[];
  status: WeeklyReportStatus;
  generatedById: string;
  approvedById: string | null;
  approvedAt: string | null;
  sentAt: string | null;
  createdAt: string;
  updatedAt: string;
  generatedBy?: WeeklyReportAuthor | null;
  approvedBy?: WeeklyReportAuthor | null;
}

export interface GenerateWeeklyReportDraftPayload {
  projectId: string;
  periodDays?: number;
}

export interface GenerateWeeklyReportDraftResponse {
  report: WeeklyProgressReport;
  fromCache: boolean;
}

export interface UpdateWeeklyReportPayload {
  title?: string;
  summary?: string;
  completedHighlights?: string[];
  inProgressItems?: string[];
  nextSteps?: string[];
  blockersForClient?: string[];
}
