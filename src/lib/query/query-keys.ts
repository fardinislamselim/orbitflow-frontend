export type QueryFilters = Record<string, unknown>;

export const queryKeys = {
  auth: {
    all: ["auth"] as const,
    me: () => [...queryKeys.auth.all, "me"] as const,
    sessions: () => [...queryKeys.auth.all, "sessions"] as const,
  },
  organizations: {
    all: ["organizations"] as const,
    lists: () => [...queryKeys.organizations.all, "list"] as const,
    list: (filters?: QueryFilters) =>
      [...queryKeys.organizations.lists(), filters ?? {}] as const,
    details: () => [...queryKeys.organizations.all, "detail"] as const,
    detail: (orgId: string) =>
      [...queryKeys.organizations.details(), orgId] as const,
    members: (orgId: string) =>
      [...queryKeys.organizations.detail(orgId), "members"] as const,
    billing: (orgId: string) =>
      [...queryKeys.organizations.detail(orgId), "billing"] as const,
  },
  workspaces: {
    all: ["workspaces"] as const,
    lists: () => [...queryKeys.workspaces.all, "list"] as const,
    list: (filters?: QueryFilters) =>
      [...queryKeys.workspaces.lists(), filters ?? {}] as const,
    details: () => [...queryKeys.workspaces.all, "detail"] as const,
    detail: (workspaceId: string) =>
      [...queryKeys.workspaces.details(), workspaceId] as const,
  },
  projects: {
    all: ["projects"] as const,
    lists: () => [...queryKeys.projects.all, "list"] as const,
    list: (filters?: QueryFilters) =>
      [...queryKeys.projects.lists(), filters ?? {}] as const,
    details: () => [...queryKeys.projects.all, "detail"] as const,
    detail: (projectId: string) =>
      [...queryKeys.projects.details(), projectId] as const,
  },
  tasks: {
    all: ["tasks"] as const,
    lists: () => [...queryKeys.tasks.all, "list"] as const,
    list: (filters?: QueryFilters) =>
      [...queryKeys.tasks.lists(), filters ?? {}] as const,
    details: () => [...queryKeys.tasks.all, "detail"] as const,
    detail: (taskId: string) => [...queryKeys.tasks.details(), taskId] as const,
    comments: (taskId: string) =>
      [...queryKeys.tasks.detail(taskId), "comments"] as const,
    attachments: (taskId: string) =>
      [...queryKeys.tasks.detail(taskId), "attachments"] as const,
  },
  deliverables: {
    all: ["deliverables"] as const,
    lists: () => [...queryKeys.deliverables.all, "list"] as const,
    list: (filters?: QueryFilters) =>
      [...queryKeys.deliverables.lists(), filters ?? {}] as const,
    details: () => [...queryKeys.deliverables.all, "detail"] as const,
    detail: (deliverableId: string) =>
      [...queryKeys.deliverables.details(), deliverableId] as const,
  },
  payments: {
    all: ["payments"] as const,
    lists: () => [...queryKeys.payments.all, "list"] as const,
    list: (filters?: QueryFilters) =>
      [...queryKeys.payments.lists(), filters ?? {}] as const,
    plans: () => [...queryKeys.payments.all, "plans"] as const,
  },
  notifications: {
    all: ["notifications"] as const,
    lists: () => [...queryKeys.notifications.all, "list"] as const,
    list: (filters?: QueryFilters) =>
      [...queryKeys.notifications.lists(), filters ?? {}] as const,
    unreadCount: () =>
      [...queryKeys.notifications.all, "unread-count"] as const,
  },
  analytics: {
    all: ["analytics"] as const,
    overview: (orgId: string | null, filters?: QueryFilters) =>
      [...queryKeys.analytics.all, "overview", orgId ?? "none", filters ?? {}] as const,
    workload: (orgId: string | null, filters?: QueryFilters) =>
      [...queryKeys.analytics.all, "workload", orgId ?? "none", filters ?? {}] as const,
    approvalTime: (orgId: string | null, filters?: QueryFilters) =>
      [...queryKeys.analytics.all, "approval-time", orgId ?? "none", filters ?? {}] as const,
  },
} as const;
