"use client";

import {
  CheckSquareOutlined,
  MessageOutlined,
  PaperClipOutlined,
} from "@ant-design/icons";
import type { DragEvent } from "react";
import {
  orbitflowMotion,
  orbitflowRadius,
  orbitflowSpacing,
} from "@/theme/tokens";
import type { Task } from "../types/tasks.types";
import { AssigneeAvatar, DueDateBadge, TaskPriorityBadge } from "./TaskBadges";

interface TaskCardProps {
  task: Task;
  onSelect: (taskId: string) => void;
  onDragStart?: (event: DragEvent<HTMLButtonElement>, task: Task) => void;
}

export function TaskCard({ task, onSelect, onDragStart }: TaskCardProps) {
  const subtasks = task.subtasks ?? [];
  const totalSubtasks = task._count?.subtasks ?? subtasks.length;
  const completedSubtasks = subtasks.filter((st) => st.isCompleted).length;
  const commentsCount = task._count?.comments ?? 0;
  const attachmentsCount = task._count?.attachments ?? 0;
  const labels = task.taskLabels ?? [];

  return (
    <button
      type="button"
      draggable={Boolean(onDragStart)}
      onClick={() => onSelect(task.id)}
      onDragStart={(event) => onDragStart?.(event, task)}
      style={{
        width: "100%",
        textAlign: "left",
        cursor: "pointer",
        backgroundColor: "var(--of-surface-card)",
        border: "1px solid var(--of-border)",
        borderRadius: orbitflowRadius.md,
        padding: orbitflowSpacing.gutterMd,
        display: "flex",
        flexDirection: "column",
        gap: 10,
        transition: `border-color ${orbitflowMotion.stateChange.durationMs}ms ${orbitflowMotion.stateChange.timingFunction}, box-shadow ${orbitflowMotion.stateChange.durationMs}ms ${orbitflowMotion.stateChange.timingFunction}`,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 8,
          flexWrap: "wrap",
        }}
      >
        <TaskPriorityBadge priority={task.priority} />
        {labels.length > 0 && (
          <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
            {labels.slice(0, 2).map((item) => (
              <span
                key={item.labelId}
                style={{
                  padding: "1px 6px",
                  borderRadius: orbitflowRadius.sm,
                  backgroundColor: "var(--of-border-subtle)",
                  color: "var(--of-on-surface-secondary)",
                  fontSize: 11,
                  fontWeight: 500,
                }}
              >
                {item.label.name}
              </span>
            ))}
          </div>
        )}
      </div>

      <div
        style={{
          color: "var(--of-on-surface)",
          fontSize: 14,
          fontWeight: 600,
          lineHeight: "20px",
          wordBreak: "break-word",
        }}
      >
        {task.title}
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 8,
          marginTop: 2,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            color: "var(--of-on-surface-muted)",
            fontSize: 12,
          }}
        >
          {totalSubtasks > 0 && (
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 4,
              }}
            >
              <CheckSquareOutlined style={{ fontSize: 12 }} />
              {completedSubtasks}/{totalSubtasks}
            </span>
          )}
          {attachmentsCount > 0 && (
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 4,
              }}
            >
              <PaperClipOutlined style={{ fontSize: 12 }} />
              {attachmentsCount}
            </span>
          )}
          {commentsCount > 0 && (
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 4,
              }}
            >
              <MessageOutlined style={{ fontSize: 12 }} />
              {commentsCount}
            </span>
          )}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <DueDateBadge dueDate={task.dueDate} status={task.status} />
          <AssigneeAvatar user={task.assignee} size={24} />
        </div>
      </div>
    </button>
  );
}
