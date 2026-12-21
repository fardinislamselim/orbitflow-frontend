"use client";

import { CalendarOutlined } from "@ant-design/icons";
import { Avatar, Tooltip } from "antd";
import { orbitflowRadius, orbitflowTypography } from "@/theme/tokens";
import {
  TASK_PRIORITY_CONFIG,
  TASK_STATUS_COLUMNS,
  type TaskPriority,
  type TaskStatus,
  type TaskUserSummary,
} from "../types/tasks.types";

export function getUserInitials(name?: string | null): string {
  if (!name) return "?";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ""}${parts[parts.length - 1][0] ?? ""}`.toUpperCase();
}

function getLocalYmd(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function isTaskOverdue(
  dueDate?: string | null,
  status?: TaskStatus,
): boolean {
  if (!dueDate || status === "DONE") return false;
  const parsed = new Date(dueDate);
  if (Number.isNaN(parsed.getTime())) return false;

  const todayYmd = getLocalYmd(new Date());
  const dateOnlyMatch = /^(\d{4}-\d{2}-\d{2})/.exec(dueDate.trim());
  if (dateOnlyMatch && dueDate.includes("T00:00:00")) {
    return todayYmd > dateOnlyMatch[1];
  }
  if (dateOnlyMatch && dueDate.trim().length === 10) {
    return todayYmd > dateOnlyMatch[1];
  }

  return todayYmd > getLocalYmd(parsed);
}

export function formatShortDate(dateValue?: string | null): string {
  if (!dateValue) return "—";
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
  });
}

export function TaskPriorityBadge({ priority }: { priority: TaskPriority }) {
  const config = TASK_PRIORITY_CONFIG[priority];
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        padding: "2px 8px",
        borderRadius: orbitflowRadius.sm,
        backgroundColor: config.bg,
        color: config.text,
        fontSize: 11,
        fontWeight: 600,
        letterSpacing: "0.02em",
        lineHeight: "16px",
      }}
    >
      {config.label}
    </span>
  );
}

export function TaskStatusBadge({ status }: { status: TaskStatus }) {
  const column =
    TASK_STATUS_COLUMNS.find((col) => col.status === status) ??
    TASK_STATUS_COLUMNS[0];

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        padding: "2px 10px",
        borderRadius: orbitflowRadius.full,
        backgroundColor: column.badgeBg,
        color: column.badgeText,
        fontSize: orbitflowTypography.scale.labelSm.fontSize,
        fontWeight: 500,
        lineHeight: "18px",
      }}
    >
      <span
        style={{
          width: 6,
          height: 6,
          borderRadius: orbitflowRadius.full,
          backgroundColor: column.dotColor,
          display: "inline-block",
        }}
      />
      {column.label}
    </span>
  );
}

export function AssigneeAvatar({
  user,
  size = 24,
}: {
  user?: TaskUserSummary | null;
  size?: number;
}) {
  if (!user) {
    return (
      <Tooltip title="Unassigned">
        <Avatar
          size={size}
          style={{
            backgroundColor: "var(--of-border-subtle)",
            color: "var(--of-on-surface-muted)",
            fontSize: Math.max(10, Math.floor(size * 0.44)),
            fontWeight: 600,
          }}
        >
          —
        </Avatar>
      </Tooltip>
    );
  }

  return (
    <Tooltip title={`${user.name} (${user.email})`}>
      <Avatar
        size={size}
        src={user.avatar ?? undefined}
        style={{
          backgroundColor: "var(--of-internal-bg)",
          color: "var(--of-internal-fg)",
          fontSize: Math.max(10, Math.floor(size * 0.44)),
          fontWeight: 600,
        }}
      >
        {getUserInitials(user.name)}
      </Avatar>
    </Tooltip>
  );
}

export function DueDateBadge({
  dueDate,
  status,
  showIcon = false,
}: {
  dueDate?: string | null;
  status?: TaskStatus;
  showIcon?: boolean;
}) {
  if (!dueDate) return null;

  const overdue = isTaskOverdue(dueDate, status);

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 4,
        padding: overdue ? "1px 6px" : "0",
        borderRadius: orbitflowRadius.sm,
        backgroundColor: overdue ? "var(--of-error-bg)" : "transparent",
        color: overdue ? "var(--of-error-fg)" : "var(--of-on-surface-muted)",
        fontSize: 12,
        fontWeight: overdue ? 600 : 400,
        lineHeight: "18px",
      }}
    >
      {showIcon && <CalendarOutlined style={{ fontSize: 11 }} />}
      {overdue ? "Overdue" : formatShortDate(dueDate)}
    </span>
  );
}
