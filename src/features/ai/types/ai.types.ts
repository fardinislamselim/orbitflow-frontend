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
