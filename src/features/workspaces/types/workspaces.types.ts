export type WorkspaceType = "INTERNAL" | "CLIENT";

export interface WorkspaceCounts {
  members: number;
  projects: number;
}

export interface WorkspaceSummary {
  id: string;
  organizationId: string;
  name: string;
  slug: string;
  type: WorkspaceType;
  description?: string | null;
  monthlyRetainerHours?: number | null;
  isArchived: boolean;
  createdAt: string;
  updatedAt: string;
  _count?: WorkspaceCounts;
}

export interface WorkspaceMember {
  id: string;
  userId: string;
  createdAt: string;
  user: {
    id: string;
    name: string;
    email: string;
    avatar?: string | null;
  };
}

export interface WorkspaceDetail extends WorkspaceSummary {
  members: WorkspaceMember[];
}

export interface ListWorkspacesFilters {
  type?: WorkspaceType;
  search?: string;
  isArchived?: boolean;
}

export type CreateWorkspacePayload =
  | {
      name: string;
      type: "INTERNAL";
      description?: string | null;
    }
  | {
      name: string;
      type: "CLIENT";
      description?: string | null;
      monthlyRetainerHours: number;
    };

export interface UpdateWorkspacePayload {
  name?: string;
  description?: string | null;
  type?: WorkspaceType;
  monthlyRetainerHours?: number | null;
  isArchived?: boolean;
}
