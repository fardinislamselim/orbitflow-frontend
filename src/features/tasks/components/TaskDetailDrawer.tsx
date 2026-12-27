"use client";

import {
  CopyOutlined,
  DeleteOutlined,
  EditOutlined,
  LinkOutlined,
} from "@ant-design/icons";
import {
  App,
  Button,
  Divider,
  Drawer,
  Empty,
  Select,
  Skeleton,
  Space,
  Tag,
  Typography,
} from "antd";
import type { ReactNode } from "react";
import { useMe } from "@/features/auth/hooks/use-auth";
import { getStoredOrgId } from "@/features/organizations/api/organizations.api";
import { useMyOrganizationsQuery } from "@/features/organizations/hooks/use-organizations";
import { selectActiveOrgId, useAppSelector } from "@/store";
import {
  orbitflowColors,
  orbitflowRadius,
  orbitflowSpacing,
  orbitflowTypography,
} from "@/theme/tokens";
import {
  useAssignTask,
  useDeleteTask,
  useMoveTask,
  useTaskDetail,
  useUpdateTask,
} from "../hooks";
import {
  TASK_PRIORITIES,
  TASK_STATUS_COLUMNS,
  type Task,
  type TaskPriority,
  type TaskStatus,
  type TaskUserSummary,
} from "../types/tasks.types";
import { SubTaskChecklist } from "./SubTaskChecklist";
import { TaskAttachmentsSection } from "./TaskAttachmentsSection";
import {
  AssigneeAvatar,
  formatShortDate,
  isTaskOverdue,
  TaskPriorityBadge,
  TaskStatusBadge,
} from "./TaskBadges";
import { TaskCommentsSection } from "./TaskCommentsSection";
import { TaskDependenciesSection } from "./TaskDependenciesSection";

const { Title, Text, Paragraph } = Typography;
const colors = orbitflowColors.light;

interface TaskDetailDrawerProps {
  taskId: string | null;
  open: boolean;
  onClose: () => void;
  onEditTask?: (task: Task) => void;
  availableAssignees?: TaskUserSummary[];
  /** Optional slot for Engineer 5's Comments component */
  commentsSlot?: (task: Task) => ReactNode;
  /** Optional slot for Engineer 5's Attachments component */
  attachmentsSlot?: (task: Task) => ReactNode;
}

export function TaskDetailDrawer({
  taskId,
  open,
  onClose,
  onEditTask,
  availableAssignees = [],
  commentsSlot,
  attachmentsSlot,
}: TaskDetailDrawerProps) {
  const { message, modal } = App.useApp();
  const reduxOrgId = useAppSelector(selectActiveOrgId);
  const meQuery = useMe();
  const orgsQuery = useMyOrganizationsQuery();
  const activeOrgId = reduxOrgId ?? getStoredOrgId();
  const activeOrg = (orgsQuery.data ?? []).find(
    (organization) => organization.id === activeOrgId,
  );
  const effectiveRole =
    meQuery.data?.role === "SUPER_ADMIN"
      ? "SUPER_ADMIN"
      : (activeOrg?.role ?? meQuery.data?.role);
  const isTeamMember = effectiveRole === "TEAM_MEMBER";
  const {
    data: task,
    isLoading,
    isError,
  } = useTaskDetail(open ? taskId : null);

  const updateTaskMutation = useUpdateTask();
  const moveTaskMutation = useMoveTask();
  const assignTaskMutation = useAssignTask();
  const deleteTaskMutation = useDeleteTask();

  const handleCopyLink = async () => {
    if (!task || typeof window === "undefined") return;
    try {
      const url = `${window.location.origin}/projects/${task.projectId}/tasks/${task.id}`;
      await navigator.clipboard.writeText(url);
      message.success("Task link copied to clipboard");
    } catch {
      message.error("Could not copy link");
    }
  };

  const handleDelete = () => {
    if (!task) return;
    modal.confirm({
      title: "Delete this task?",
      content: `"${task.title}" will be moved to trash. This action can affect linked project progress.`,
      okText: "Delete Task",
      okButtonProps: { danger: true },
      cancelText: "Cancel",
      onOk: async () => {
        await deleteTaskMutation.mutateAsync(task.id);
        onClose();
      },
    });
  };

  const assigneeOptions = (() => {
    const map = new Map<string, TaskUserSummary>();
    for (const user of availableAssignees) {
      map.set(user.id, user);
    }
    if (task?.assignee) {
      map.set(task.assignee.id, task.assignee);
    }
    return Array.from(map.values());
  })();

  const overdue = isTaskOverdue(task?.dueDate, task?.status);

  return (
    <Drawer
      open={open}
      onClose={onClose}
      size="large"
      destroyOnHidden
      title={
        task ? (
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span
              style={{
                padding: "2px 8px",
                borderRadius: orbitflowRadius.sm,
                backgroundColor: colors.internalContainer,
                color: colors.onInternalContainer,
                fontFamily: orbitflowTypography.fonts.mono,
                fontSize: 12,
                fontWeight: 600,
              }}
            >
              TASK-{task.id.slice(0, 6).toUpperCase()}
            </span>
            {task.project && (
              <Text style={{ fontSize: 13, color: colors.onSurfaceMuted }}>
                {task.project.name}
              </Text>
            )}
          </div>
        ) : (
          "Task Details"
        )
      }
      extra={
        task ? (
          <Space>
            <Button
              size="small"
              icon={<CopyOutlined />}
              onClick={() => void handleCopyLink()}
            >
              Copy Link
            </Button>
            {onEditTask && !isTeamMember && (
              <Button
                size="small"
                icon={<EditOutlined />}
                onClick={() => onEditTask(task)}
              >
                Edit
              </Button>
            )}
            {!isTeamMember && <Button
              size="small"
              danger
              icon={<DeleteOutlined />}
              loading={deleteTaskMutation.isPending}
              onClick={handleDelete}
              aria-label="Delete task"
            />}
          </Space>
        ) : null
      }
    >
      {isLoading ? (
        <Skeleton active paragraph={{ rows: 8 }} />
      ) : isError || !task ? (
        <Empty description="Task not found or unavailable." />
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "minmax(0, 1fr) 260px",
            gap: orbitflowSpacing.gutterLg,
            alignItems: "start",
          }}
        >
          {/* Main Left Column */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: orbitflowSpacing.gutterMd,
            }}
          >
            <div
              style={{
                backgroundColor: colors.surfaceCard,
                border: `1px solid ${colors.border}`,
                borderRadius: orbitflowRadius.lg,
                padding: orbitflowSpacing.gutterMd,
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  marginBottom: 8,
                }}
              >
                <TaskStatusBadge status={task.status} />
                <TaskPriorityBadge priority={task.priority} />
              </div>

              <Title
                level={4}
                style={{
                  margin: "0 0 12px 0",
                  color: colors.onSurface,
                }}
              >
                {task.title}
              </Title>

              <Text
                style={{
                  display: "block",
                  fontSize: 12,
                  fontWeight: 500,
                  color: colors.onSurfaceMuted,
                  marginBottom: 6,
                }}
              >
                Description
              </Text>
              <Paragraph
                style={{
                  margin: 0,
                  padding: 12,
                  borderRadius: orbitflowRadius.md,
                  backgroundColor: colors.surface,
                  border: `1px solid ${colors.borderSubtle}`,
                  color: task.description
                    ? colors.onSurface
                    : colors.onSurfaceMuted,
                  whiteSpace: "pre-wrap",
                }}
              >
                {task.description || "No description provided."}
              </Paragraph>
            </div>

            <SubTaskChecklist
              taskId={task.id}
              subtasks={task.subtasks ?? []}
              canManage={!isTeamMember}
            />

            {commentsSlot ? (
              commentsSlot(task)
            ) : (
              <TaskCommentsSection
                taskId={task.id}
                projectId={task.projectId}
              />
            )}
            {attachmentsSlot ? (
              attachmentsSlot(task)
            ) : (
              <TaskAttachmentsSection taskId={task.id} />
            )}
          </div>

          {/* Right Metadata Sidebar */}
          <div
            style={{
              backgroundColor: colors.surfaceCard,
              border: `1px solid ${colors.border}`,
              borderRadius: orbitflowRadius.lg,
              padding: orbitflowSpacing.gutterMd,
              display: "flex",
              flexDirection: "column",
              gap: 14,
            }}
          >
            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <Text style={{ fontSize: 12, color: colors.onSurfaceMuted }}>
                Status
              </Text>
              <Select<TaskStatus>
                value={task.status}
                loading={moveTaskMutation.isPending}
                disabled={
                  isTeamMember && task.assigneeId !== meQuery.data?.id
                }
                onChange={(nextStatus) =>
                  moveTaskMutation.mutate({
                    taskId: task.id,
                    payload: {
                      status: nextStatus,
                      position: 0,
                      version: task.version,
                    },
                  })
                }
                options={TASK_STATUS_COLUMNS.filter((col) =>
                  isTeamMember
                    ? col.status === "INTERNAL_REVIEW" ||
                      col.status === "CLIENT_REVIEW"
                    : true,
                ).map((col) => ({
                  value: col.status,
                  label: col.label,
                }))}
              />
            </div>

            {!isTeamMember && <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <Text style={{ fontSize: 12, color: colors.onSurfaceMuted }}>
                Priority
              </Text>
              <Select<TaskPriority>
                value={task.priority}
                loading={updateTaskMutation.isPending}
                onChange={(nextPriority) =>
                  updateTaskMutation.mutate({
                    taskId: task.id,
                    payload: {
                      priority: nextPriority,
                      version: task.version,
                    },
                  })
                }
                options={TASK_PRIORITIES.map((priority) => ({
                  value: priority,
                  label: priority,
                }))}
              />
            </div>}

            {!isTeamMember && <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <Text style={{ fontSize: 12, color: colors.onSurfaceMuted }}>
                Assignee
              </Text>
              {assigneeOptions.length > 0 ? (
                <Select
                  allowClear
                  placeholder="Unassigned"
                  value={task.assigneeId ?? undefined}
                  loading={assignTaskMutation.isPending}
                  onChange={(nextAssignee) =>
                    assignTaskMutation.mutate({
                      taskId: task.id,
                      payload: { assigneeId: nextAssignee ?? null },
                    })
                  }
                  options={assigneeOptions.map((member) => ({
                    value: member.id,
                    label: member.name,
                  }))}
                />
              ) : (
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <AssigneeAvatar user={task.assignee} size={24} />
                  <Text style={{ fontSize: 13 }}>
                    {task.assignee?.name ?? "Unassigned"}
                  </Text>
                </div>
              )}
            </div>}

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 8,
              }}
            >
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <Text style={{ fontSize: 12, color: colors.onSurfaceMuted }}>
                  Start Date
                </Text>
                <div
                  style={{
                    padding: "6px 8px",
                    borderRadius: orbitflowRadius.sm,
                    border: `1px solid ${colors.border}`,
                    fontSize: 12,
                    color: colors.onSurface,
                  }}
                >
                  {formatShortDate(task.startDate)}
                </div>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <Text style={{ fontSize: 12, color: colors.onSurfaceMuted }}>
                  Due Date
                </Text>
                <div
                  style={{
                    padding: "6px 8px",
                    borderRadius: orbitflowRadius.sm,
                    border: `1px solid ${
                      overdue ? colors.onErrorContainer : colors.border
                    }`,
                    backgroundColor: overdue
                      ? colors.errorContainer
                      : "transparent",
                    fontSize: 12,
                    fontWeight: overdue ? 600 : 400,
                    color: overdue ? colors.onErrorContainer : colors.onSurface,
                  }}
                >
                  {formatShortDate(task.dueDate)}
                </div>
              </div>
            </div>

            {task.taskLabels && task.taskLabels.length > 0 && (
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                <Text style={{ fontSize: 12, color: colors.onSurfaceMuted }}>
                  Labels
                </Text>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                  {task.taskLabels.map((item) => (
                    <Tag key={item.labelId}>{item.label.name}</Tag>
                  ))}
                </div>
              </div>
            )}

            <TaskDependenciesSection task={task} />

            <Divider style={{ margin: "4px 0" }} />

            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <Text style={{ fontSize: 12, color: colors.onSurfaceMuted }}>
                Created {formatShortDate(task.createdAt)}
                {task.creator ? ` by ${task.creator.name}` : ""}
              </Text>
              <Text style={{ fontSize: 12, color: colors.onSurfaceMuted }}>
                Updated {formatShortDate(task.updatedAt)}
              </Text>
            </div>
          </div>
        </div>
      )}
    </Drawer>
  );
}
