"use client";

import { PlusOutlined, SearchOutlined, ThunderboltOutlined } from "@ant-design/icons";
import {
  Alert,
  Button,
  Checkbox,
  Empty,
  Input,
  Pagination,
  Select,
  Skeleton,
  Space,
  Typography,
} from "antd";
import type { DragEvent, ReactNode } from "react";
import { useMemo, useState } from "react";
import { AiBriefToTasksModal } from "@/features/ai/components/AiBriefToTasksModal";
import { useMe } from "@/features/auth/hooks/use-auth";
import { getStoredOrgId } from "@/features/organizations/api/organizations.api";
import { useMyOrganizationsQuery } from "@/features/organizations/hooks/use-organizations";
import { isOrgAdminRole } from "@/features/organizations/utils/roles";
import { selectActiveOrgId, useAppSelector } from "@/store";
import {
  orbitflowColors,
  orbitflowRadius,
  orbitflowSpacing,
} from "@/theme/tokens";
import {
  useMoveTask,
  useProjectMembersForMention,
  useProjectTasks,
  useTasks,
} from "../hooks";
import {
  TASK_PRIORITIES,
  TASK_STATUS_COLUMNS,
  type Task,
  type TaskPriority,
  type TaskStatus,
  type TaskUserSummary,
} from "../types/tasks.types";
import { getUserInitials } from "./TaskBadges";
import { TaskCard } from "./TaskCard";
import { TaskDetailDrawer } from "./TaskDetailDrawer";
import { TaskFormModal } from "./TaskFormModal";

const { Text } = Typography;
const colors = orbitflowColors.light;

interface TaskKanbanBoardProps {
  projectId?: string;
  currentUserId?: string;
  defaultOnlyMyTasks?: boolean;
  availableAssignees?: TaskUserSummary[];
  showHeaderAction?: boolean;
  commentsSlot?: (task: Task) => ReactNode;
  attachmentsSlot?: (task: Task) => ReactNode;
}

export function TaskKanbanBoard({
  projectId,
  currentUserId,
  defaultOnlyMyTasks = false,
  availableAssignees = [],
  showHeaderAction = true,
  commentsSlot,
  attachmentsSlot,
}: TaskKanbanBoardProps) {
  const [search, setSearch] = useState("");
  const [priorityFilter, setPriorityFilter] = useState<
    TaskPriority | undefined
  >(undefined);
  const [assigneeFilter, setAssigneeFilter] = useState<string | undefined>(
    undefined,
  );
  const [onlyMyTasks, setOnlyMyTasks] = useState(defaultOnlyMyTasks);
  const [page, setPage] = useState(1);

  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [createDefaultStatus, setCreateDefaultStatus] =
    useState<TaskStatus>("TODO");
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const reduxOrgId = useAppSelector(selectActiveOrgId);
  const meQuery = useMe();
  const orgsQuery = useMyOrganizationsQuery();
  const orgs = orgsQuery.data ?? [];
  const storedOrReduxOrgId = reduxOrgId ?? getStoredOrgId();
  const activeOrg =
    orgs.find((o) => o.id === storedOrReduxOrgId) ?? orgs[0] ?? null;
  const effectiveRole =
    meQuery.data?.role === "SUPER_ADMIN"
      ? "SUPER_ADMIN"
      : (activeOrg?.role ?? meQuery.data?.role);
  const canUseAiBrief =
    Boolean(projectId) &&
    (isOrgAdminRole(effectiveRole) || effectiveRole === "PROJECT_MANAGER");
  const isTeamMember = effectiveRole === "TEAM_MEMBER";

  const [draggedTask, setDraggedTask] = useState<Task | null>(null);
  const [dragOverStatus, setDragOverStatus] = useState<TaskStatus | null>(null);

  const effectiveAssigneeId =
    onlyMyTasks && currentUserId ? currentUserId : assigneeFilter;

  const queryFilters = useMemo(
    () => ({
      search: search.trim() || undefined,
      priority: priorityFilter,
      assigneeId: effectiveAssigneeId,
      page,
      limit: 100,
      sortBy: "position" as const,
      sortOrder: "asc" as const,
    }),
    [search, priorityFilter, effectiveAssigneeId, page],
  );

  const projectTasksQuery = useProjectTasks(
    projectId,
    queryFilters,
    Boolean(projectId),
  );
  const allTasksQuery = useTasks(
    queryFilters,
    !projectId && (!defaultOnlyMyTasks || Boolean(currentUserId)),
  );
  const activeQuery = projectId ? projectTasksQuery : allTasksQuery;

  const moveTaskMutation = useMoveTask();

  const tasks = activeQuery.data?.data ?? [];

  const meta = activeQuery.data?.meta;
  const projectMembersQuery = useProjectMembersForMention(projectId);


  const derivedAssignees = useMemo(() => {
    const map = new Map<string, TaskUserSummary>();
    for (const member of availableAssignees) {
      map.set(member.id, member);
    }
    for (const member of projectMembersQuery.data ?? []) {
      map.set(member.user.id, member.user);
    }
    for (const task of tasks) {
      if (task.assignee) {
        map.set(task.assignee.id, task.assignee);
      }
    }
    return Array.from(map.values());
  }, [availableAssignees, projectMembersQuery.data, tasks]);

  const tasksByStatus = useMemo(() => {
    const grouped: Record<TaskStatus, Task[]> = {
      BACKLOG: [],
      TODO: [],
      IN_PROGRESS: [],
      INTERNAL_REVIEW: [],
      CLIENT_REVIEW: [],
      DONE: [],
    };

    for (const task of tasks) {
      grouped[task.status].push(task);
    }

    for (const status of Object.keys(grouped) as TaskStatus[]) {
      grouped[status].sort((a, b) => a.position - b.position);
    }

    return grouped;
  }, [tasks]);

  const handleOpenCreate = (status: TaskStatus = "TODO") => {
    setEditingTask(null);
    setCreateDefaultStatus(status);
    setCreateModalOpen(true);
  };

  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    setCreateDefaultStatus(task.status);
    setCreateModalOpen(true);
  };

  const handleDragStart = (event: DragEvent<HTMLButtonElement>, task: Task) => {
    if (
      isTeamMember &&
      (task.assigneeId !== currentUserId ||
        (task.status !== "IN_PROGRESS" &&
          task.status !== "INTERNAL_REVIEW"))
    ) {
      event.preventDefault();
      return;
    }
    event.dataTransfer.setData("text/plain", task.id);
    event.dataTransfer.effectAllowed = "move";
    setDraggedTask(task);
  };

  const handleDragOverColumn = (
    event: DragEvent<HTMLElement>,
    status: TaskStatus,
  ) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
    if (dragOverStatus !== status) {
      setDragOverStatus(status);
    }
  };

  const handleDropOnColumn = (
    event: DragEvent<HTMLElement>,
    targetStatus: TaskStatus,
  ) => {
    event.preventDefault();
    setDragOverStatus(null);

    if (!draggedTask) return;
    if (
      isTeamMember &&
      (draggedTask.assigneeId !== currentUserId ||
        (targetStatus !== "INTERNAL_REVIEW" &&
          targetStatus !== "CLIENT_REVIEW"))
    ) {
      setDraggedTask(null);
      return;
    }
    if (draggedTask.status === targetStatus) {
      setDraggedTask(null);
      return;
    }

    const nextPosition = tasksByStatus[targetStatus].length;
    moveTaskMutation.mutate({
      taskId: draggedTask.id,
      payload: {
        status: targetStatus,
        position: nextPosition,
        version: draggedTask.version,
      },
    });
    setDraggedTask(null);
  };

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: orbitflowSpacing.gutterMd,
      }}
    >
      {/* Filter Toolbar matching Stitch Kanban Board */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
          flexWrap: "wrap",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            flexWrap: "wrap",
          }}
        >
          <Input
            allowClear
            prefix={<SearchOutlined style={{ color: colors.onSurfaceMuted }} />}
            placeholder="Search tasks..."
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
            style={{ width: 220 }}
          />

          <Select<TaskPriority>
            allowClear
            placeholder="All Priorities"
            value={priorityFilter}
            onChange={(val) => {
              setPage(1);
              setPriorityFilter(val);
            }}
            style={{ width: 150 }}
            options={TASK_PRIORITIES.map((priority) => ({
              value: priority,
              label: priority,
            }))}
          />

          {derivedAssignees.length > 0 && (
            <Space size={6}>
              <Button
                size="small"
                shape="round"
                type={!assigneeFilter && !onlyMyTasks ? "primary" : "default"}
                onClick={() => {
                  setAssigneeFilter(undefined);
                  setOnlyMyTasks(false);
                }}
              >
                All
              </Button>
              {derivedAssignees.slice(0, 5).map((member) => {
                const isSelected = assigneeFilter === member.id && !onlyMyTasks;
                return (
                  <Button
                    key={member.id}
                    size="small"
                    shape="circle"
                    type={isSelected ? "primary" : "default"}
                    title={member.name}
                    onClick={() => {
                      setOnlyMyTasks(false);
                      setAssigneeFilter(isSelected ? undefined : member.id);
                    }}
                  >
                    {getUserInitials(member.name)}
                  </Button>
                );
              })}
            </Space>
          )}
        </div>

        <Space size={12}>
          {currentUserId && (
            <Checkbox
              checked={onlyMyTasks}
              onChange={(e) => {
                setPage(1);
                setOnlyMyTasks(e.target.checked);
              }}
            >
              My Tasks
            </Checkbox>
          )}

          {canUseAiBrief && (
            <Button
              icon={<ThunderboltOutlined />}
              onClick={() => setAiModalOpen(true)}
            >
              AI Brief-to-Tasks
            </Button>
          )}

          {showHeaderAction && (
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => handleOpenCreate("TODO")}
            >
              New Task
            </Button>
          )}
        </Space>
      </div>

      {activeQuery.isError && (
        <Alert
          type="error"
          showIcon
          title="Could not load tasks"
          description="Make sure the backend API is running and reachable."
        />
      )}

      {/* Kanban Columns */}
      {activeQuery.isLoading ? (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, minmax(260px, 1fr))",
            gap: orbitflowSpacing.gutterMd,
          }}
        >
          {TASK_STATUS_COLUMNS.slice(0, 4).map((col) => (
            <div
              key={col.status}
              style={{
                backgroundColor: colors.surface,
                border: `1px solid ${colors.border}`,
                borderRadius: orbitflowRadius.lg,
                padding: orbitflowSpacing.gutterMd,
              }}
            >
              <Skeleton active paragraph={{ rows: 4 }} />
            </div>
          ))}
        </div>
      ) : (
        <div
          style={{
            display: "flex",
            gap: orbitflowSpacing.gutterMd,
            overflowX: "auto",
            paddingBottom: 12,
            alignItems: "flex-start",
          }}
        >
          {TASK_STATUS_COLUMNS.map((column) => {
            const columnTasks = tasksByStatus[column.status];
            const isDropTarget = dragOverStatus === column.status;

            return (
              <section
                key={column.status}
                aria-label={`${column.label} column`}
                onDragOver={(event) =>
                  handleDragOverColumn(event, column.status)
                }
                onDragLeave={() => {
                  if (dragOverStatus === column.status) {
                    setDragOverStatus(null);
                  }
                }}
                onDrop={(event) => handleDropOnColumn(event, column.status)}
                style={{
                  minWidth: 280,
                  width: 280,
                  flexShrink: 0,
                  backgroundColor: isDropTarget
                    ? colors.internalContainer
                    : colors.surface,
                  border: `1px solid ${
                    isDropTarget ? colors.primary : colors.border
                  }`,
                  borderRadius: orbitflowRadius.lg,
                  padding: 12,
                  display: "flex",
                  flexDirection: "column",
                  gap: 10,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "2px 4px",
                  }}
                >
                  <div
                    style={{ display: "flex", alignItems: "center", gap: 8 }}
                  >
                    <span
                      style={{
                        width: 8,
                        height: 8,
                        borderRadius: orbitflowRadius.full,
                        backgroundColor: column.dotColor,
                        display: "inline-block",
                      }}
                    />
                    <Text
                      strong
                      style={{ fontSize: 13, color: colors.onSurface }}
                    >
                      {column.label}
                    </Text>
                    <span
                      style={{
                        padding: "0 7px",
                        borderRadius: orbitflowRadius.full,
                        backgroundColor: column.badgeBg,
                        color: column.badgeText,
                        fontSize: 11,
                        fontWeight: 600,
                        lineHeight: "18px",
                      }}
                    >
                      {columnTasks.length}
                    </span>
                  </div>
                </div>

                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 8,
                    minHeight: 40,
                  }}
                >
                  {columnTasks.length === 0 ? (
                    <div
                      style={{
                        padding: "16px 8px",
                        borderRadius: orbitflowRadius.md,
                        border: `1px dashed ${colors.border}`,
                        textAlign: "center",
                      }}
                    >
                      <Empty
                        image={Empty.PRESENTED_IMAGE_SIMPLE}
                        description={
                          <Text
                            style={{
                              fontSize: 12,
                              color: colors.onSurfaceMuted,
                            }}
                          >
                            Drop task here
                          </Text>
                        }
                        style={{ margin: 0 }}
                      />
                    </div>
                  ) : (
                    columnTasks.map((task) => (
                      <TaskCard
                        key={task.id}
                        task={task}
                        onSelect={setSelectedTaskId}
                        onDragStart={isTeamMember ? undefined : handleDragStart}
                      />
                    ))
                  )}
                </div>

                <Button
                  type="text"
                  icon={<PlusOutlined />}
                  onClick={() => handleOpenCreate(column.status)}
                  style={{
                    justifyContent: "flex-start",
                    color: colors.onSurfaceMuted,
                    fontSize: 13,
                  }}
                >
                  Add Task
                </Button>
              </section>
            );
          })}
        </div>
      )}

      {meta && meta.total > 0 ? (
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 12,
          }}
        >
          <Text style={{ fontSize: 12, color: colors.onSurfaceMuted }}>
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
        </div>
      ) : null}

      {projectId && canUseAiBrief && (
        <AiBriefToTasksModal
          open={aiModalOpen}
          projectId={projectId}
          onClose={() => setAiModalOpen(false)}
        />
      )}

      <TaskFormModal
        key={editingTask?.id ?? `new-${createDefaultStatus}`}
        open={createModalOpen}
        onClose={() => {
          setCreateModalOpen(false);
          setEditingTask(null);
        }}
        projectId={projectId}
        defaultStatus={createDefaultStatus}
        editingTask={editingTask}
        availableAssignees={derivedAssignees}
      />

      <TaskDetailDrawer
        taskId={selectedTaskId}
        open={Boolean(selectedTaskId)}
        onClose={() => setSelectedTaskId(null)}
        onEditTask={handleEditTask}
        availableAssignees={derivedAssignees}
        commentsSlot={commentsSlot}
        attachmentsSlot={attachmentsSlot}
      />
    </div>
  );
}
