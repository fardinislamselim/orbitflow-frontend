"use client";

import { ArrowLeftOutlined, DeleteOutlined } from "@ant-design/icons";
import { Flex, Select, Space, Typography } from "antd";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  AppButton,
  AppCard,
  ConfirmModal,
  EmptyState,
  LoadingSkeleton,
  PageHeader,
} from "@/components/ui";
import { orbitflowRadius, orbitflowSpacing } from "@/theme/tokens";
import {
  useDeleteTask,
  useMoveTask,
  useTaskDetail,
  useUpdateTask,
} from "../hooks";
import {
  TASK_PRIORITIES,
  TASK_STATUS_COLUMNS,
  type TaskPriority,
  type TaskStatus,
} from "../types/tasks.types";
import { SubTaskChecklist } from "./SubTaskChecklist";
import { TaskAttachmentsSection } from "./TaskAttachmentsSection";
import {
  AssigneeAvatar,
  DueDateBadge,
  formatShortDate,
  TaskPriorityBadge,
  TaskStatusBadge,
} from "./TaskBadges";
import { TaskCommentsSection } from "./TaskCommentsSection";
import { TaskDependenciesSection } from "./TaskDependenciesSection";

const { Text, Paragraph } = Typography;

interface TaskDetailPageViewProps {
  projectId: string;
  taskId: string;
}

export function TaskDetailPageView({
  projectId,
  taskId,
}: TaskDetailPageViewProps) {
  const router = useRouter();
  const [deleteOpen, setDeleteOpen] = useState(false);

  const taskQuery = useTaskDetail(taskId);
  const updateTaskMutation = useUpdateTask();
  const moveTaskMutation = useMoveTask();
  const deleteTaskMutation = useDeleteTask();

  const task = taskQuery.data;

  const handleConfirmDelete = async () => {
    if (!task) return;
    await deleteTaskMutation.mutateAsync(task.id);
    setDeleteOpen(false);
    router.push(`/projects/${projectId}/board`);
  };

  if (taskQuery.isLoading) {
    return <LoadingSkeleton variant="page" rows={6} />;
  }

  if (taskQuery.isError || !task) {
    return (
      <EmptyState
        title="Task not found"
        description="This task may have been deleted or you do not have permission to view it."
        action={
          <Link href={`/projects/${projectId}/board`}>
            <AppButton variant="primary">Back to Board</AppButton>
          </Link>
        }
      />
    );
  }

  return (
    <Flex vertical gap={orbitflowSpacing.gutterLg}>
      <PageHeader
        breadcrumb={
          <Link
            href={`/projects/${projectId}/board`}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              color: "var(--of-on-surface-muted)",
            }}
          >
            <ArrowLeftOutlined />
            <span>Back to Project Board</span>
          </Link>
        }
        title={task.title}
        subtitle={`TASK-${task.id.slice(0, 6).toUpperCase()}`}
        actions={
          <AppButton
            variant="destructive"
            icon={<DeleteOutlined />}
            onClick={() => setDeleteOpen(true)}
          >
            Delete Task
          </AppButton>
        }
      />

      <div className="of-grid-2">
        <Flex vertical gap={orbitflowSpacing.gutterMd}>
          <AppCard padding="lg">
            <Flex vertical gap={orbitflowSpacing.gutterSm}>
              <Text
                strong
                style={{ fontSize: 15, color: "var(--of-on-surface)" }}
              >
                Description
              </Text>
              <Paragraph
                style={{
                  margin: 0,
                  color: task.description
                    ? "var(--of-on-surface-secondary)"
                    : "var(--of-on-surface-muted)",
                  whiteSpace: "pre-wrap",
                }}
              >
                {task.description || "No description provided."}
              </Paragraph>
            </Flex>
          </AppCard>

          <SubTaskChecklist taskId={task.id} subtasks={task.subtasks ?? []} />

          <TaskCommentsSection taskId={task.id} projectId={task.projectId} />

          <TaskAttachmentsSection taskId={task.id} />
        </Flex>

        <AppCard padding="lg">
          <Space
            orientation="vertical"
            size={orbitflowSpacing.gutterMd}
            style={{ width: "100%" }}
          >
            <Flex justify="space-between" align="center">
              <Text style={{ color: "var(--of-on-surface-muted)" }}>
                Status
              </Text>
              <Select
                value={task.status}
                style={{ width: 180 }}
                loading={moveTaskMutation.isPending}
                onChange={(nextStatus: TaskStatus) =>
                  void moveTaskMutation.mutateAsync({
                    taskId: task.id,
                    payload: {
                      status: nextStatus,
                      position: task.position,
                      version: task.version,
                    },
                  })
                }
                options={TASK_STATUS_COLUMNS.map((col) => ({
                  label: col.label,
                  value: col.status,
                }))}
              />
            </Flex>

            <Flex justify="space-between" align="center">
              <Text style={{ color: "var(--of-on-surface-muted)" }}>
                Priority
              </Text>
              <Select
                value={task.priority}
                style={{ width: 180 }}
                loading={updateTaskMutation.isPending}
                onChange={(nextPriority: TaskPriority) =>
                  void updateTaskMutation.mutateAsync({
                    taskId: task.id,
                    payload: { priority: nextPriority, version: task.version },
                  })
                }
                options={TASK_PRIORITIES.map((p) => ({ label: p, value: p }))}
              />
            </Flex>

            <Flex justify="space-between" align="center">
              <Text style={{ color: "var(--of-on-surface-muted)" }}>
                Current Badges
              </Text>
              <Flex gap={8}>
                <TaskStatusBadge status={task.status} />
                <TaskPriorityBadge priority={task.priority} />
              </Flex>
            </Flex>

            <Flex justify="space-between" align="center">
              <Text style={{ color: "var(--of-on-surface-muted)" }}>
                Assignee
              </Text>
              <Flex align="center" gap={8}>
                <AssigneeAvatar user={task.assignee} size={24} />
                <Text style={{ color: "var(--of-on-surface)" }}>
                  {task.assignee?.name ?? "Unassigned"}
                </Text>
              </Flex>
            </Flex>

            <Flex justify="space-between" align="center">
              <Text style={{ color: "var(--of-on-surface-muted)" }}>
                Timeline
              </Text>
              <Flex align="center" gap={8}>
                <span
                  style={{
                    fontSize: 13,
                    color: "var(--of-on-surface-secondary)",
                    borderRadius: orbitflowRadius.sm,
                  }}
                >
                  {formatShortDate(task.startDate)} →{" "}
                  {formatShortDate(task.dueDate)}
                </span>
                <DueDateBadge
                  dueDate={task.dueDate}
                  status={task.status}
                  showIcon
                />
              </Flex>
            </Flex>

            <TaskDependenciesSection task={task} />
          </Space>
        </AppCard>
      </div>

      <ConfirmModal
        open={deleteOpen}
        title="Delete this task?"
        description={`Are you sure you want to delete "${task.title}"?`}
        confirmLabel="Delete Task"
        destructive
        loading={deleteTaskMutation.isPending}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setDeleteOpen(false)}
      />
    </Flex>
  );
}
