export type DeliverableStatus =
  | "SUBMITTED"
  | "IN_REVIEW"
  | "APPROVED"
  | "CHANGES_REQUESTED";

export type ApprovalDecision = "APPROVED" | "CHANGES_REQUESTED";

export interface DeliverableApproval {
  id: string;
  status: ApprovalDecision;
  feedback?: string | null;
  reviewedAt: string;
  reviewer: {
    id: string;
    name: string;
    email: string;
  };
}

export interface DeliverableVersion {
  id: string;
  versionNumber: number;
  fileUrl: string;
  fileName: string;
  changeNote?: string | null;
  uploadedBy: string;
  createdAt: string;
  approvals: DeliverableApproval[];
}

export interface Deliverable {
  id: string;
  organizationId: string;
  projectId: string;
  title: string;
  description?: string | null;
  status: DeliverableStatus;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  creator: {
    id: string;
    name: string;
    avatar?: string | null;
  };
  project: {
    id: string;
    name: string;
    workspace: {
      id: string;
      name: string;
      type: "INTERNAL" | "CLIENT";
    };
  };
  versions: DeliverableVersion[];
}

export interface DeliverableListFilters {
  projectId?: string;
  status?: DeliverableStatus;
  page?: number;
  limit?: number;
}

export interface ReviewDeliverablePayload {
  versionId?: string;
  status: ApprovalDecision;
  feedback?: string;
}

export interface ProjectOption {
  id: string;
  name: string;
  workspaceId: string;
}
