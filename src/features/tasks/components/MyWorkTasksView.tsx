"use client";

import {
  AppstoreOutlined,
  PlusOutlined,
  SearchOutlined,
  UnorderedListOutlined,
} from "@ant-design/icons";
import {
  Button,
  Input,
  Segmented,
  Select,
  Space,
  Table,
  Typography,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import { useMemo, useState } from "react";
import { LoadingSkeleton } from "@/components/ui";
import { useMe } from "@/features/auth/hooks/use-auth";
import {
  orbitflowColors,
  orbitflowRadius,
  orbitflowSpacing,
  orbitflowTypography,
} from "@/theme/tokens";
import { useTasks } from "../hooks";
import {
  TASK_PRIORITIES,
  TASK_STATUS_COLUMNS,
  type Task,
  type TaskPriority,
  type TaskStatus,
} from "../types/tasks.types";
import {
  AssigneeAvatar,
  DueDateBadge,
  isTaskOverdue,
  TaskPriorityBadge,
  TaskStatusBadge,
} from "./TaskBadges";
import { TaskDetailDrawer } from "./TaskDetailDrawer";
import { TaskFormModal } from "./TaskFormModal";
import { TaskKanbanBoard } from "./TaskKanbanBoard";

const { Title, Text } = Typography;
const colors = orbitflowColors.light;

type ViewMode = "board" | "list";

interface MyWorkTasksViewProps {
  projectId?: string;
  currentUserId?: string;
}

export function MyWorkTasksView({
  projectId,
  currentUserId,
}: MyWorkTasksViewProps) {
  const meQuery = useMe(!currentUserId);
  const resolvedUserId = currentUserId ?? meQuery.data?.id;

  const [viewMode, setViewMode] = useState<ViewMode>("board");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<TaskStatus | undefined>(
    undefined,
  );
  const [priorityFilter, setPriorityFilter] = useState<
    TaskPriority | undefined
  >(undefined);
  const [page, setPage] = useState(1);

  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const tasksQuery = useTasks(
    {
      projectId,
      assigneeId: resolvedUserId,
      search: search.trim() || undefined,
      status: statusFilter,
      priority: priorityFilter,
      page: viewMode === "list" ? page : 1,
      limit: viewMode === "list" ? 20 : 100,
      sortBy: "position",
      sortOrder: "asc",
    },
    Boolean(resolvedUserId),
  );

  if (!resolvedUserId && meQuery.isLoading) {
    return <LoadingSkeleton variant="page" rows={6} />;
  }

  const tasks = tasksQuery.data?.data ?? [];
  const totalTasks = tasksQuery.data?.meta.total ?? tasks.length;

  const stats = useMemo(() => {
    const completed = tasks.filter((t) => t.status === "DONE").length;
    const inProgress = tasks.filter((t) => t.status === "IN_PROGRESS").length;
    const overdue = tasks.filter((t) =>
      isTaskOverdue(t.dueDate, t.status),
    ).length;
    const completionPct =
      tasks.length > 0 ? Math.round((completed / tasks.length) * 100) : 0;

    return { completed, inProgress, overdue, completionPct };
  }, [tasks]);

  const columns: ColumnsType<Task> = [
    {
      title: "Task",
      dataIndex: "title",
      key: "title",
      render: (_value, record) => (
        <Button
          type="link"
          onClick={() => setSelectedTaskId(record.id)}
          style={{
            padding: 0,
            height: "auto",
            fontWeight: 600,
            color: colors.onSurface,
            textAlign: "left",
          }}
        >
          {record.title}
        </Button>
      ),
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      width: 160,
      render: (status: TaskStatus) => <TaskStatusBadge status={status} />,
    },
    {
      title: "Priority",
      dataIndex: "priority",
      key: "priority",
      width: 120,
      render: (priority: TaskPriority) => (
        <TaskPriorityBadge priority={priority} />
      ),
    },
    {
      title: "Assignee",
      dataIndex: "assignee",
      key: "assignee",
      width: 180,
      render: (_value, record) => (
        <Space size={8}>
          <AssigneeAvatar user={record.assignee} size={24} />
          <Text style={{ fontSize: 13 }}>
            {record.assignee?.name ?? "Unassigned"}
          </Text>
        </Space>
      ),
    },
    {
      title: "Due Date",
      dataIndex: "dueDate",
      key: "dueDate",
      width: 130,
      render: (_value, record) => (
        <DueDateBadge
          dueDate={record.dueDate}
          status={record.status}
          showIcon
        />
      ),
    },
  ];

  const isTruncated = totalTasks > tasks.length;
  const scopeSuffix = isTruncated
    ? ` (showing ${tasks.length} of ${totalTasks})`
    : "";

  const kpiCards = [
    {
      label: "Total Tasks",
      value: totalTasks,
      pill: "Across 6 columns",
      pillBg: colors.borderSubtle,
      pillColor: colors.onSurfaceSecondary,
    },
    {
      label: `Completed Tasks${isTruncated ? " (Page)" : ""}`,
      value: stats.completed,
      pill: `${stats.completionPct}% done${scopeSuffix}`,
      pillBg: colors.clientContainer,
      pillColor: colors.onClientContainer,
    },
    {
      label: `In Progress${isTruncated ? " (Page)" : ""}`,
      value: stats.inProgress,
      pill: isTruncated ? `Page ${page} only` : "Active work",
      pillBg: colors.internalContainer,
      pillColor: colors.onInternalContainer,
    },
    {
      label: `Overdue Tasks${isTruncated ? " (Page)" : ""}`,
      value: stats.overdue,
      pill: isTruncated
        ? `Page ${page} only`
        : stats.overdue > 0
          ? "Needs attention"
          : "On track",
      pillBg:
        stats.overdue > 0 ? colors.warningContainer : colors.clientContainer,
      pillColor:
        stats.overdue > 0
          ? colors.onWarningContainer
          : colors.onClientContainer,
    },
  ];

  return (
    <div
      style={{
        padding: orbitflowSpacing.pageMargin,
        display: "flex",
        flexDirection: "column",
        gap: orbitflowSpacing.gutterLg,
      }}
    >
      {/* Page Header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 16,
          flexWrap: "wrap",
        }}
      >
        <div>
          <Title
            level={3}
            style={{
              margin: 0,
              color: colors.onSurface,
              letterSpacing: orbitflowTypography.scale.headlineLg.letterSpacing,
            }}
          >
            My Work & Tasks
          </Title>
          <Text style={{ color: colors.onSurfaceMuted, fontSize: 14 }}>
            Track tasks, manage sub-task checklists, and update Kanban board
            progress.
          </Text>
        </div>

        <Space size={12}>
          <Segmented<ViewMode>
            value={viewMode}
            onChange={(value) => setViewMode(value)}
            options={[
              {
                label: "Board",
                value: "board",
                icon: <AppstoreOutlined />,
              },
              {
                label: "List",
                value: "list",
                icon: <UnorderedListOutlined />,
              },
            ]}
          />
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => {
              setEditingTask(null);
              setCreateModalOpen(true);
            }}
          >
            New Task
          </Button>
        </Space>
      </div>

      {/* KPI Strip matching Stitch Overview */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: orbitflowSpacing.gutterMd,
        }}
      >
        {kpiCards.map((card) => (
          <div
            key={card.label}
            style={{
              backgroundColor: colors.surfaceCard,
              border: `1px solid ${colors.border}`,
              borderRadius: orbitflowRadius.lg,
              padding: orbitflowSpacing.gutterMd,
              display: "flex",
              flexDirection: "column",
              gap: 10,
            }}
          >
            <Text style={{ fontSize: 13, color: colors.onSurfaceMuted }}>
              {card.label}
            </Text>
            <div
              style={{
                display: "flex",
                alignItems: "baseline",
                justifyContent: "space-between",
                gap: 8,
              }}
            >
              <span
                style={{
                  fontSize: orbitflowTypography.scale.kpiLg.fontSize,
                  fontWeight: orbitflowTypography.scale.kpiLg.fontWeight,
                  lineHeight: orbitflowTypography.scale.kpiLg.lineHeight,
                  color: colors.onSurface,
                }}
              >
                {card.value}
              </span>
              <span
                style={{
                  padding: "2px 8px",
                  borderRadius: orbitflowRadius.sm,
                  backgroundColor: card.pillBg,
                  color: card.pillColor,
                  fontSize: 12,
                  fontWeight: 500,
                }}
              >
                {card.pill}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Main View */}
      {viewMode === "board" ? (
        <TaskKanbanBoard
          projectId={projectId}
          currentUserId={resolvedUserId}
          defaultOnlyMyTasks
          showHeaderAction={false}
        />
      ) : (
        <div
          style={{
            backgroundColor: colors.surfaceCard,
            border: `1px solid ${colors.border}`,
            borderRadius: orbitflowRadius.lg,
            padding: orbitflowSpacing.gutterMd,
            display: "flex",
            flexDirection: "column",
            gap: orbitflowSpacing.gutterMd,
          }}
        >
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <Input
              allowClear
              prefix={
                <SearchOutlined style={{ color: colors.onSurfaceMuted }} />
              }
              placeholder="Search tasks..."
              value={search}
              onChange={(e) => {
                setPage(1);
                setSearch(e.target.value);
              }}
              style={{ width: 240 }}
            />
            <Select<TaskStatus>
              allowClear
              placeholder="All Statuses"
              value={statusFilter}
              onChange={(val) => {
                setPage(1);
                setStatusFilter(val);
              }}
              style={{ width: 160 }}
              options={TASK_STATUS_COLUMNS.map((col) => ({
                value: col.status,
                label: col.label,
              }))}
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
          </div>

          <Table<Task>
            rowKey="id"
            loading={tasksQuery.isLoading}
            columns={columns}
            dataSource={tasks}
            pagination={{
              current: page,
              pageSize: 20,
              total: totalTasks,
              onChange: (nextPage) => setPage(nextPage),
              showSizeChanger: false,
            }}
          />
        </div>
      )}

      <TaskFormModal
        key={editingTask?.id ?? "my-work-new-task"}
        open={createModalOpen}
        onClose={() => {
          setCreateModalOpen(false);
          setEditingTask(null);
        }}
        projectId={projectId}
        editingTask={editingTask}
      />

      <TaskDetailDrawer
        taskId={selectedTaskId}
        open={Boolean(selectedTaskId)}
        onClose={() => setSelectedTaskId(null)}
        onEditTask={(task) => {
          setEditingTask(task);
          setCreateModalOpen(true);
        }}
      />
    </div>
  );
}
