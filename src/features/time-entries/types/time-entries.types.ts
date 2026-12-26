export interface TimeEntry {
  id: string;
  organizationId: string;
  projectId: string;
  taskId: string;
  userId: string;
  description: string | null;
  startedAt: string;
  endedAt: string | null;
  durationSeconds: number | null;
  isManual: boolean;
  isBillable: boolean;
  createdAt: string;
  updatedAt: string;
  isRunning: boolean;
  elapsedSeconds: number;
  task: { id: string; title: string } | null;
  project: { id: string; name: string } | null;
  user: { id: string; name: string; avatar: string | null } | null;
}

export interface StartTimerPayload {
  taskId: string;
  description?: string;
  isBillable?: boolean;
}

export interface StopTimerPayload {
  description?: string;
}

/** Send endedAt or durationMinutes, not both. */
export interface CreateTimeEntryPayload {
  taskId: string;
  startedAt: string;
  endedAt?: string;
  durationMinutes?: number;
  description?: string;
  isBillable?: boolean;
}

export interface UpdateTimeEntryPayload {
  startedAt?: string;
  endedAt?: string;
  description?: string | null;
  isBillable?: boolean;
}

export interface TimeEntryListFilters {
  page?: number;
  limit?: number;
  taskId?: string;
  projectId?: string;
  userId?: string;
  from?: string;
  to?: string;
}

export interface TimeEntryListResponse {
  success: boolean;
  message: string;
  data: TimeEntry[];
  meta: { page: number; limit: number; total: number; totalPage: number };
}

export interface UserTimeTotal {
  userId: string;
  name: string;
  totalSeconds: number;
}

export interface TaskTimeSummary {
  taskId: string;
  totalSeconds: number;
  billableSeconds: number;
  entryCount: number;
  runningCount: number;
  byUser: UserTimeTotal[];
}

export interface CapacityMemberRow {
  userId: string;
  name: string;
  email: string;
  avatar: string | null;
  dailySeconds: number[];
  totalSeconds: number;
  capacitySeconds: number;
  utilization: number;
}

export interface TeamCapacity {
  weekStart: string;
  weekEnd: string;
  days: string[];
  tzOffsetMinutes: number;
  capacityHoursPerDay: number;
  workingDaysPerWeek: number;
  members: CapacityMemberRow[];
  totals: {
    dailySeconds: number[];
    totalSeconds: number;
    capacitySeconds: number;
  };
}

export interface WorkspaceBurnRate {
  workspaceId: string;
  month: string;
  retainerHours: number | null;
  loggedHours: number;
  burnPercent: number | null;
  status: "NO_RETAINER" | "ON_TRACK" | "AT_RISK" | "OVER_BUDGET";
}

export interface BurnRateFilters {
  month?: string;
  tzOffsetMinutes?: number;
}

export interface CapacityFilters {
  weekStart?: string;
  workspaceId?: string;
  capacityHoursPerDay?: number;
  tzOffsetMinutes?: number;
}
