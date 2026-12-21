"use client";

import { Tag } from "antd";
import type { ProjectStatus } from "../types/projects.types";

const PROJECT_STATUS_META: Record<
  ProjectStatus,
  { label: string; color: string }
> = {
  PLANNING: { label: "Planning", color: "default" },
  ACTIVE: { label: "Active", color: "green" },
  ON_HOLD: { label: "On Hold", color: "orange" },
  COMPLETED: { label: "Completed", color: "blue" },
  CANCELED: { label: "Canceled", color: "red" },
};

export function ProjectStatusBadge({ status }: { status: ProjectStatus }) {
  const meta = PROJECT_STATUS_META[status] ?? {
    label: status,
    color: "default",
  };
  return (
    <Tag color={meta.color} style={{ marginInlineEnd: 0, fontWeight: 500 }}>
      {meta.label}
    </Tag>
  );
}
