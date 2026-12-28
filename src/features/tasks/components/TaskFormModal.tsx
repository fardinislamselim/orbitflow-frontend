"use client";

import { useForm } from "@tanstack/react-form";
import { Button, Input, Modal, Select, Space, Typography } from "antd";
import { useEffect, useMemo } from "react";
import { getStoredOrgId } from "@/features/organizations/api/organizations.api";
import { useOrganizationDetailQuery } from "@/features/organizations/hooks/use-organizations";
import { useProjectDetailQuery } from "@/features/projects/hooks/use-projects";
import { selectActiveOrgId, useAppSelector } from "@/store";
import { orbitflowColors, orbitflowSpacing } from "@/theme/tokens";
import { useCreateTask, useUpdateTask } from "../hooks";
import {
  type CreateTaskFormValues,
  createTaskSchema,
  type UpdateTaskFormValues,
  updateTaskSchema,
} from "../schemas/task.schema";
import {
  TASK_PRIORITIES,
  TASK_STATUS_COLUMNS,
  type Task,
  type TaskPriority,
  type TaskStatus,
  type TaskUserSummary,
} from "../types/tasks.types";

const { Text } = Typography;
const colors = orbitflowColors.light;

interface TaskFormModalProps {
  open: boolean;
  onClose: () => void;
  projectId?: string;
  defaultStatus?: TaskStatus;
  editingTask?: Task | null;
  availableAssignees?: TaskUserSummary[];
}

function toDateInputValue(isoDate?: string | null): string {
  if (!isoDate) return "";
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toISOString().slice(0, 10);
}

function getFieldError(errors: unknown[]): string | null {
  if (!errors.length) return null;
  const first = errors[0];
  if (typeof first === "string") return first;
  if (
    typeof first === "object" &&
    first !== null &&
    "message" in first &&
    typeof (first as { message?: unknown }).message === "string"
  ) {
    return (first as { message: string }).message;
  }
  return "Invalid value";
}

export function TaskFormModal({
  open,
  onClose,
  projectId,
  defaultStatus = "TODO",
  editingTask,
  availableAssignees = [],
}: TaskFormModalProps) {
  const isEditing = Boolean(editingTask);
  const createTaskMutation = useCreateTask();
  const updateTaskMutation = useUpdateTask();
  const reduxOrgId = useAppSelector(selectActiveOrgId);
  const resolvedOrgId = reduxOrgId ?? getStoredOrgId();
  const targetProjectId = editingTask?.projectId ?? projectId ?? "";

  const shouldFetchMembers = open && availableAssignees.length === 0;
  const projectDetailQuery = useProjectDetailQuery(
    shouldFetchMembers && targetProjectId ? resolvedOrgId : null,
    targetProjectId,
  );
  const orgDetailQuery = useOrganizationDetailQuery(
    shouldFetchMembers && !targetProjectId ? resolvedOrgId : null,
  );

  const resolvedAssignees = useMemo<TaskUserSummary[]>(() => {
    if (availableAssignees.length > 0) {
      return availableAssignees;
    }

    const projectMembers = projectDetailQuery.data?.members ?? [];
    if (projectMembers.length > 0) {
      return projectMembers.map((m) => ({
        id: m.user.id,
        name: m.user.name,
        email: m.user.email,
        avatar: m.user.avatar ?? null,
      }));
    }

    const orgMembers = orgDetailQuery.data?.members ?? [];
    return orgMembers
      .filter((m) => m.status === "ACTIVE")
      .map((m) => ({
        id: m.userId ?? m.user.id,
        name: m.user.name,
        email: m.user.email,
        avatar: m.user.avatar ?? null,
      }));
  }, [
    availableAssignees,
    projectDetailQuery.data?.members,
    orgDetailQuery.data?.members,
  ]);

  const form = useForm({
    defaultValues: {
      projectId: editingTask?.projectId ?? projectId ?? "",
      title: editingTask?.title ?? "",
      description: editingTask?.description ?? "",
      status: editingTask?.status ?? defaultStatus,
      priority: (editingTask?.priority ?? "MEDIUM") as TaskPriority,
      assigneeId: editingTask?.assigneeId ?? "",
      startDate: toDateInputValue(editingTask?.startDate),
      dueDate: toDateInputValue(editingTask?.dueDate),
    },
    validators: {
      onSubmit: ({ value }) => {
        if (isEditing) {
          const parsed = updateTaskSchema.safeParse(value);
          if (!parsed.success) {
            return parsed.error.issues[0]?.message ?? "Validation failed";
          }
          return undefined;
        }
        const parsed = createTaskSchema.safeParse(value);
        if (!parsed.success) {
          return parsed.error.issues[0]?.message ?? "Validation failed";
        }
        return undefined;
      },
    },
    onSubmit: async ({ value }) => {
      if (isEditing && editingTask) {
        const parsed: UpdateTaskFormValues = updateTaskSchema.parse(value);
        await updateTaskMutation.mutateAsync({
          taskId: editingTask.id,
          payload: {
            title: parsed.title,
            description: parsed.description || null,
            status: parsed.status,
            priority: parsed.priority,
            assigneeId: parsed.assigneeId || null,
            startDate: parsed.startDate
              ? new Date(parsed.startDate).toISOString()
              : null,
            dueDate: parsed.dueDate
              ? new Date(parsed.dueDate).toISOString()
              : null,
            version: editingTask.version,
          },
        });
        onClose();
        return;
      }

      const parsed: CreateTaskFormValues = createTaskSchema.parse(value);
      await createTaskMutation.mutateAsync({
        projectId: parsed.projectId,
        title: parsed.title,
        description: parsed.description || undefined,
        status: parsed.status,
        priority: parsed.priority,
        assigneeId: parsed.assigneeId || undefined,
        startDate: parsed.startDate
          ? new Date(parsed.startDate).toISOString()
          : null,
        dueDate: parsed.dueDate ? new Date(parsed.dueDate).toISOString() : null,
      });
      form.reset();
      onClose();
    },
  });

  const isSubmitting =
    createTaskMutation.isPending || updateTaskMutation.isPending;

  useEffect(() => {
    if (!open) return;
    form.setFieldValue("projectId", editingTask?.projectId ?? projectId ?? "");
    form.setFieldValue("title", editingTask?.title ?? "");
    form.setFieldValue("description", editingTask?.description ?? "");
    form.setFieldValue("status", editingTask?.status ?? defaultStatus);
    form.setFieldValue(
      "priority",
      (editingTask?.priority ?? "MEDIUM") as TaskPriority,
    );
    form.setFieldValue("assigneeId", editingTask?.assigneeId ?? "");
    form.setFieldValue("startDate", toDateInputValue(editingTask?.startDate));
    form.setFieldValue("dueDate", toDateInputValue(editingTask?.dueDate));
  }, [open, editingTask, projectId, defaultStatus, form]);

  const handleClose = () => {
    form.reset();
    onClose();
  };

  return (
    <Modal
      open={open}
      title={isEditing ? "Edit Task" : "Create New Task"}
      onCancel={handleClose}
      footer={null}
      destroyOnHidden
      width={560}
    >
      <form
        onSubmit={(event) => {
          event.preventDefault();
          event.stopPropagation();
          void form.handleSubmit();
        }}
        style={{
          display: "flex",
          flexDirection: "column",
          gap: orbitflowSpacing.gutterMd,
          marginTop: orbitflowSpacing.gutterMd,
        }}
      >
        {!isEditing && !projectId && (
          <form.Field
            name="projectId"
            validators={{
              onBlur: ({ value }) => {
                if (!value.trim()) return "Project ID is required";
                return undefined;
              },
            }}
          >
            {(field) => {
              const err = getFieldError(field.state.meta.errors);
              return (
                <div
                  style={{ display: "flex", flexDirection: "column", gap: 4 }}
                >
                  <label
                    htmlFor="task-project-id"
                    style={{
                      fontSize: 13,
                      fontWeight: 500,
                      color: colors.onSurface,
                    }}
                  >
                    Project ID *
                  </label>
                  <Input
                    id="task-project-id"
                    placeholder="Enter project UUID"
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(e.target.value)}
                    status={err ? "error" : undefined}
                  />
                  {err && (
                    <Text
                      style={{ fontSize: 12, color: colors.onErrorContainer }}
                    >
                      {err}
                    </Text>
                  )}
                </div>
              );
            }}
          </form.Field>
        )}

        <form.Field
          name="title"
          validators={{
            onBlur: ({ value }) => {
              if (!value.trim()) return "Task title is required";
              if (value.trim().length > 255)
                return "Task title cannot exceed 255 characters";
              return undefined;
            },
          }}
        >
          {(field) => {
            const err = getFieldError(field.state.meta.errors);
            return (
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <label
                  htmlFor="task-title"
                  style={{
                    fontSize: 13,
                    fontWeight: 500,
                    color: colors.onSurface,
                  }}
                >
                  Task Title *
                </label>
                <Input
                  id="task-title"
                  placeholder="e.g. Apple Pay token verification & fallback state"
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  status={err ? "error" : undefined}
                />
                {err && (
                  <Text
                    style={{ fontSize: 12, color: colors.onErrorContainer }}
                  >
                    {err}
                  </Text>
                )}
              </div>
            );
          }}
        </form.Field>

        <form.Field name="description">
          {(field) => (
            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <label
                htmlFor="task-description"
                style={{
                  fontSize: 13,
                  fontWeight: 500,
                  color: colors.onSurface,
                }}
              >
                Description
              </label>
              <Input.TextArea
                id="task-description"
                rows={3}
                placeholder="Describe acceptance criteria, edge cases, or implementation notes..."
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.value)}
              />
            </div>
          )}
        </form.Field>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: orbitflowSpacing.gutterMd,
          }}
        >
          <form.Field name="status">
            {(field) => (
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <Text style={{ fontSize: 13, fontWeight: 500 }}>Status</Text>
                <Select<TaskStatus>
                  value={field.state.value}
                  onChange={(val) => field.handleChange(val)}
                  options={TASK_STATUS_COLUMNS.map((col) => ({
                    value: col.status,
                    label: col.label,
                  }))}
                />
              </div>
            )}
          </form.Field>

          <form.Field name="priority">
            {(field) => (
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <Text style={{ fontSize: 13, fontWeight: 500 }}>Priority</Text>
                <Select<TaskPriority>
                  value={field.state.value}
                  onChange={(val) => field.handleChange(val)}
                  options={TASK_PRIORITIES.map((priority) => ({
                    value: priority,
                    label: priority,
                  }))}
                />
              </div>
            )}
          </form.Field>
        </div>

        <form.Field name="assigneeId">
          {(field) => (
            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <Text style={{ fontSize: 13, fontWeight: 500 }}>Assignee</Text>
              <Select<string>
                showSearch
                optionFilterProp="label"
                placeholder="Unassigned"
                value={field.state.value || ""}
                onChange={(val) => field.handleChange(val ?? "")}
                options={[
                  { value: "", label: "Unassigned" },
                  ...resolvedAssignees.map((user) => ({
                    value: user.id,
                    label: user.email
                      ? `${user.name} (${user.email})`
                      : user.name,
                  })),
                ]}
              />
            </div>
          )}
        </form.Field>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: orbitflowSpacing.gutterMd,
          }}
        >
          <form.Field name="startDate">
            {(field) => (
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <label
                  htmlFor="task-start-date"
                  style={{
                    fontSize: 13,
                    fontWeight: 500,
                    color: colors.onSurface,
                  }}
                >
                  Start Date
                </label>
                <Input
                  id="task-start-date"
                  type="date"
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                />
              </div>
            )}
          </form.Field>

          <form.Field name="dueDate">
            {(field) => (
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <label
                  htmlFor="task-due-date"
                  style={{
                    fontSize: 13,
                    fontWeight: 500,
                    color: colors.onSurface,
                  }}
                >
                  Due Date
                </label>
                <Input
                  id="task-due-date"
                  type="date"
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                />
              </div>
            )}
          </form.Field>
        </div>

        <form.Subscribe selector={(state) => state.errors}>
          {(formErrors) => {
            const err = getFieldError(formErrors);
            if (!err) return null;
            return (
              <Text style={{ fontSize: 12, color: colors.onErrorContainer }}>
                {err}
              </Text>
            );
          }}
        </form.Subscribe>

        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            marginTop: orbitflowSpacing.gutterSm,
          }}
        >
          <Space>
            <Button onClick={handleClose} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button type="primary" htmlType="submit" loading={isSubmitting}>
              {isEditing ? "Save Changes" : "Create Task"}
            </Button>
          </Space>
        </div>
      </form>
    </Modal>
  );
}
