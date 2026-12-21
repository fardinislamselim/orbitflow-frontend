export type AnalyticsRange = "7d" | "30d" | "90d" | "all";

export interface AnalyticsFilterParams {
  workspaceId?: string;
  projectId?: string;
  range?: AnalyticsRange;
}

export interface AnalyticsOverviewKpis {
  totalProjects: number;
  activeProjects: number;
  totalTasks: number;
  completedTasks: number;
  overdueTasks: number;
  pendingDeliverables: number;
  averageCompletionRate: number;
}

export interface AnalyticsStatusBreakdownItem {
  status: string;
  count: number;
}

export interface AnalyticsPriorityBreakdownItem {
  priority: string;
  count: number;
}

export interface AnalyticsOverviewData {
  kpis: AnalyticsOverviewKpis;
  statusBreakdown: AnalyticsStatusBreakdownItem[];
  priorityBreakdown: AnalyticsPriorityBreakdownItem[];
}

export interface AnalyticsWorkloadItem {
  userId: string;
  name: string;
  avatar: string | null;
  totalAssigned: number;
  inProgress: number;
  inReview: number;
  completed: number;
  overdue: number;
}

export interface AnalyticsApprovalTrendItem {
  date: string;
  approved: number;
  changesRequested: number;
  avgHours: number;
}

export interface AnalyticsApprovalTimeData {
  averageTurnaroundHours: number;
  totalReviewed: number;
  approvedCount: number;
  changesRequestedCount: number;
  trends: AnalyticsApprovalTrendItem[];
}
