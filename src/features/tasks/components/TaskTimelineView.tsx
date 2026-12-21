"use client";

import { CalendarOutlined, PlusOutlined } from "@ant-design/icons";
import { Flex, Pagination, Select, Typography } from "antd";
import Link from "next/link";
import { useMemo, useState } from "react";
import {
  AppButton,
  AppCard,
  EmptyState,
  LoadingSkeleton,
} from "@/components/ui";
import { orbitflowRadius, orbitflowSpacing } from "@/theme/tokens";
import { useProjectTasks } from "../hooks";
import {
  TASK_STATUS_COLUMNS,
  type Task,
  type TaskPriority,
} from "../types/tasks.types";
import {
  AssigneeAvatar,
  formatShortDate,
  isTaskOverdue,
  TaskPriorityBadge,
  TaskStatusBadge,
} from "./TaskBadges";
import { TaskDetailDrawer } from "./TaskDetailDrawer";
import { TaskFormModal } from "./TaskFormModal";

const { Text, Title } = Typography;

interface TaskTimelineViewProps {
  projectId: string;
}

const MS_PER_DAY = 24 * 60 * 60 * 1000;

function startOfDayUtc(date: Date): number {
  return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
}

export function TaskTimelineView({ projectId }: TaskTimelineViewProps) {
  const [priorityFilter, setPriorityFilter] = useState<
    TaskPriority | undefined
  >(undefined);
  const [page, setPage] = useState(1);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  const tasksQuery = useProjectTasks(projectId, {
    priority: priorityFilter,
    page,
    limit: 100,
    sortBy: "dueDate",
    sortOrder: "asc",
  });

  const tasks = tasksQuery.data?.data ?? [];
  const meta = tasksQuery.data?.meta;

  const { datedTasks, undatedTasks, windowStart, totalDays } = useMemo(() => {
    const dated: Array<{ task: Task; startMs: number; endMs: number }> = [];
    const undated: Task[] = [];

    for (const task of tasks) {
      const startRaw = task.startDate ?? task.dueDate;
      const endRaw = task.dueDate ?? task.startDate;
      if (!startRaw || !endRaw) {
        undated.push(task);
        continue;
      }
      const parsedStart = new Date(startRaw);
      const parsedEnd = new Date(endRaw);
      if (
        !Number.isFinite(parsedStart.getTime()) ||
        !Number.isFinite(parsedEnd.getTime())
      ) {
        undated.push(task);
        continue;
      }
      const startMs = startOfDayUtc(parsedStart);
      const endMs = Math.max(startMs, startOfDayUtc(parsedEnd));
      if (!Number.isFinite(startMs) || !Number.isFinite(endMs)) {
        undated.push(task);
        continue;
      }
      dated.push({ task, startMs, endMs });
    }

    if (dated.length === 0) {
      const today = startOfDayUtc(new Date());
      return {
        datedTasks: dated,
        undatedTasks: undated,
        windowStart: today,
        totalDays: 14,
      };
    }

    const minStart = Math.min(...dated.map((d) => d.startMs)) - MS_PER_DAY;
    const maxEnd = Math.max(...dated.map((d) => d.endMs)) + MS_PER_DAY * 2;
    const span = Math.max(7, Math.ceil((maxEnd - minStart) / MS_PER_DAY));

    return {
      datedTasks: dated,
      undatedTasks: undated,
      windowStart: minStart,
      totalDays: span,
    };
  }, [tasks]);

  if (tasksQuery.isLoading) {
    return <LoadingSkeleton variant="table" rows={6} />;
  }

  return (
    <Flex vertical gap={orbitflowSpacing.gutterLg}>
      <Flex
        justify="space-between"
        align="center"
        wrap="wrap"
        gap={orbitflowSpacing.gutterMd}
      >
        <Flex align="center" gap={orbitflowSpacing.gutterSm}>
          <Select
            allowClear
            placeholder="All Priorities"
            value={priorityFilter}
            onChange={setPriorityFilter}
            style={{ width: 160 }}
            options={[
              { label: "LOW", value: "LOW" },
              { label: "MEDIUM", value: "MEDIUM" },
              { label: "HIGH", value: "HIGH" },
              { label: "URGENT", value: "URGENT" },
            ]}
          />
          <Text style={{ fontSize: 13, color: "var(--of-on-surface-muted)" }}>
            {datedTasks.length} scheduled · {undatedTasks.length} unscheduled
          </Text>
        </Flex>

        <AppButton
          variant="primary"
          icon={<PlusOutlined />}
          onClick={() => setCreateOpen(true)}
        >
          New Task
        </AppButton>
      </Flex>

      {tasks.length === 0 ? (
        <EmptyState
          title="No tasks in this project"
          description="Create tasks with start and due dates to visualize your project timeline."
          action={
            <AppButton
              variant="primary"
              icon={<PlusOutlined />}
              onClick={() => setCreateOpen(true)}
            >
              Create Task
            </AppButton>
          }
        />
      ) : (
        <AppCard padding="md" style={{ padding: 0, overflow: "hidden" }}>
          <div style={{ overflowX: "auto" }}>
            <div style={{ minWidth: 720 }}>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "280px 1fr",
                  borderBottom: "1px solid var(--of-border)",
                  backgroundColor: "var(--of-surface)",
                  padding: `${orbitflowSpacing.gutterSm}px ${orbitflowSpacing.gutterMd}px`,
                }}
              >
                <Text
                  style={{
                    fontSize: 12,
                    fontWeight: 600,
                    color: "var(--of-on-surface-muted)",
                  }}
                >
                  Task
                </Text>
                <Flex justify="space-between">
                  <Text
                    style={{
                      fontSize: 12,
                      color: "var(--of-on-surface-muted)",
                    }}
                  >
                    {formatShortDate(new Date(windowStart).toISOString())}
                  </Text>
                  <Text
                    style={{
                      fontSize: 12,
                      color: "var(--of-on-surface-muted)",
                    }}
                  >
                    {totalDays}-day window
                  </Text>
                  <Text
                    style={{
                      fontSize: 12,
                      color: "var(--of-on-surface-muted)",
                    }}
                  >
                    {formatShortDate(
                      new Date(
                        windowStart + totalDays * MS_PER_DAY,
                      ).toISOString(),
                    )}
                  </Text>
                </Flex>
              </div>

              {datedTasks.map(({ task, startMs, endMs }) => {
                const offsetDays = Math.max(
                  0,
                  (startMs - windowStart) / MS_PER_DAY,
                );
                const durationDays = Math.max(
                  1,
                  Math.ceil((endMs - startMs) / MS_PER_DAY) + 1,
                );
                const leftPct = Math.min(95, (offsetDays / totalDays) * 100);
                const widthPct = Math.max(
                  4,
                  Math.min(100 - leftPct, (durationDays / totalDays) * 100),
                );
                const overdue = isTaskOverdue(task.dueDate, task.status);
                const colMeta = TASK_STATUS_COLUMNS.find(
                  (c) => c.status === task.status,
                );

                return (
                  <div
                    key={task.id}
                    style={{
                      display: "grid",
                      gridTemplateColumns: "280px 1fr",
                      alignItems: "center",
                      borderBottom: "1px solid var(--of-border-subtle)",
                      padding: `${orbitflowSpacing.gutterSm}px ${orbitflowSpacing.gutterMd}px`,
                    }}
                  >
                    <Flex
                      align="center"
                      gap={8}
                      style={{ paddingRight: 12, minWidth: 0 }}
                    >
                      <AssigneeAvatar user={task.assignee} size={24} />
                      <button
                        type="button"
                        onClick={() => setSelectedTaskId(task.id)}
                        style={{
                          border: "none",
                          background: "transparent",
                          padding: 0,
                          cursor: "pointer",
                          textAlign: "left",
                          fontSize: 13,
                          fontWeight: 500,
                          color: "var(--of-on-surface)",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {task.title}
                      </button>
                    </Flex>

                    <div
                      style={{
                        position: "relative",
                        height: 28,
                        backgroundColor: "var(--of-surface)",
                        borderRadius: orbitflowRadius.sm,
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedTaskId(task.id)}
                        title={`${task.title} (${formatShortDate(task.startDate)} → ${formatShortDate(task.dueDate)})`}
                        style={{
                          position: "absolute",
                          top: 4,
                          bottom: 4,
                          left: `${leftPct}%`,
                          width: `${widthPct}%`,
                          borderRadius: orbitflowRadius.sm,
                          border: "none",
                          cursor: "pointer",
                          backgroundColor: overdue
                            ? "var(--of-error-fg)"
                            : (colMeta?.dotColor ?? "var(--of-primary)"),
                          color: "var(--of-on-primary)",
                          fontSize: 11,
                          fontWeight: 500,
                          paddingInline: 8,
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                          textAlign: "left",
                        }}
                      >
                        {task.title}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </AppCard>
      )}

      {undatedTasks.length > 0 && (
        <AppCard padding="lg">
          <Flex vertical gap={orbitflowSpacing.gutterSm}>
            <Flex align="center" gap={8}>
              <CalendarOutlined style={{ color: "var(--of-on-surface-muted)" }} />
              <Title
                level={5}
                style={{ margin: 0, color: "var(--of-on-surface)" }}
              >
                Unscheduled Tasks ({undatedTasks.length})
              </Title>
            </Flex>
            {undatedTasks.map((task) => (
              <Flex
                key={task.id}
                justify="space-between"
                align="center"
                style={{
                  paddingBlock: 6,
                  borderBottom: "1px solid var(--of-border-subtle)",
                }}
              >
                <Flex align="center" gap={8}>
                  <TaskStatusBadge status={task.status} />
                  <Link
                    href={`/projects/${projectId}/tasks/${task.id}`}
                    style={{
                      fontWeight: 500,
                      color: "var(--of-on-surface)",
                    }}
                  >
                    {task.title}
                  </Link>
                </Flex>
                <TaskPriorityBadge priority={task.priority} />
              </Flex>
            ))}
          </Flex>
        </AppCard>
      )}

      <TaskDetailDrawer
        taskId={selectedTaskId}
        open={Boolean(selectedTaskId)}
        onClose={() => setSelectedTaskId(null)}
      />

      {meta && meta.total > 0 ? (
        <Flex justify="space-between" align="center" wrap="wrap" gap={12}>
          <Text style={{ fontSize: 12, color: "var(--of-on-surface-muted)" }}>
            Showing {tasks.length} of {meta.total} tasks
          </Text>
          {meta.total > meta.limit ? (
            <Pagination
              current={meta.page}
              pageSize={meta.limit}
              total={meta.total}
              showSizeChanger={false}
              onChange={(nextPage) => setPage(nextPage)}
            />
          ) : null}
        </Flex>
      ) : null}

      <TaskFormModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        projectId={projectId}
      />
    </Flex>
  );
}
