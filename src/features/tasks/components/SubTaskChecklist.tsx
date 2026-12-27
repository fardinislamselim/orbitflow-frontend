"use client";

import {
  CheckOutlined,
  CloseOutlined,
  DeleteOutlined,
  EditOutlined,
  PlusOutlined,
} from "@ant-design/icons";
import { useForm } from "@tanstack/react-form";
import {
  Button,
  Checkbox,
  Input,
  Popconfirm,
  Progress,
  Space,
  Typography,
} from "antd";
import { useState } from "react";
import { orbitflowRadius, orbitflowSpacing } from "@/theme/tokens";
import {
  useCreateSubTask,
  useDeleteSubTask,
  useToggleSubTask,
  useUpdateSubTask,
} from "../hooks";
import { createSubTaskSchema } from "../schemas/task.schema";
import type { SubTask } from "../types/tasks.types";
import { AssigneeAvatar } from "./TaskBadges";

const { Text } = Typography;

interface SubTaskChecklistProps {
  taskId: string;
  subtasks: SubTask[];
  canManage?: boolean;
}

export function SubTaskChecklist({
  taskId,
  subtasks,
  canManage = true,
}: SubTaskChecklistProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState("");

  const createSubTaskMutation = useCreateSubTask(taskId);
  const updateSubTaskMutation = useUpdateSubTask(taskId);
  const toggleSubTaskMutation = useToggleSubTask(taskId);
  const deleteSubTaskMutation = useDeleteSubTask(taskId);

  const total = subtasks.length;
  const completed = subtasks.filter((item) => item.isCompleted).length;
  const percent = total > 0 ? Math.round((completed / total) * 100) : 0;

  const addForm = useForm({
    defaultValues: {
      title: "",
      description: "",
      assigneeId: "",
    },
    validators: {
      onSubmit: ({ value }) => {
        const parsed = createSubTaskSchema.safeParse(value);
        if (!parsed.success) {
          return (
            parsed.error.issues[0]?.message ?? "Sub-task title is required"
          );
        }
        return undefined;
      },
    },
    onSubmit: async ({ value }) => {
      const parsed = createSubTaskSchema.parse(value);
      await createSubTaskMutation.mutateAsync({
        title: parsed.title,
        description: parsed.description || null,
        assigneeId: parsed.assigneeId || null,
      });
      addForm.reset();
    },
  });

  const handleSaveEdit = async (subtask: SubTask) => {
    const trimmed = editingTitle.trim();
    if (!trimmed) return;
    await updateSubTaskMutation.mutateAsync({
      subtaskId: subtask.id,
      payload: { title: trimmed },
    });
    setEditingId(null);
    setEditingTitle("");
  };

  return (
    <div
      style={{
        backgroundColor: "var(--of-surface-card)",
        border: "1px solid var(--of-border)",
        borderRadius: orbitflowRadius.lg,
        padding: orbitflowSpacing.gutterMd,
        display: "flex",
        flexDirection: "column",
        gap: 12,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 8,
        }}
      >
        <Text strong style={{ fontSize: 15, color: "var(--of-on-surface)" }}>
          Sub-tasks
        </Text>
        <Text style={{ fontSize: 12, color: "var(--of-on-surface-muted)" }}>
          {completed} of {total} completed · {percent}%
        </Text>
      </div>

      <Progress
        percent={percent}
        showInfo={false}
        strokeColor="var(--of-primary)"
        railColor="var(--of-border-subtle)"
        size="small"
      />

      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        {subtasks.length === 0 ? (
          <Text style={{ fontSize: 13, color: "var(--of-on-surface-muted)" }}>
            No sub-tasks yet. Add checklist items below to track progress.
          </Text>
        ) : (
          subtasks.map((subtask) => {
            const isEditing = editingId === subtask.id;

            return (
              <div
                key={subtask.id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 8,
                  padding: "6px 8px",
                  borderRadius: orbitflowRadius.sm,
                  border: "1px solid var(--of-border-subtle)",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    flex: 1,
                    minWidth: 0,
                  }}
                >
                  <Checkbox
                    checked={subtask.isCompleted}
                    disabled={!canManage}
                    onChange={() => toggleSubTaskMutation.mutate(subtask.id)}
                  />
                  {isEditing ? (
                    <Input
                      size="small"
                      value={editingTitle}
                      onChange={(e) => setEditingTitle(e.target.value)}
                      onPressEnter={() => void handleSaveEdit(subtask)}
                      autoFocus
                    />
                  ) : (
                    <Text
                      style={{
                        fontSize: 13,
                        color: subtask.isCompleted
                          ? "var(--of-on-surface-muted)"
                          : "var(--of-on-surface)",
                        textDecoration: subtask.isCompleted
                          ? "line-through"
                          : "none",
                        wordBreak: "break-word",
                      }}
                    >
                      {subtask.title}
                    </Text>
                  )}
                </div>

                {canManage && <Space size={4}>
                  {subtask.assignee && (
                    <AssigneeAvatar user={subtask.assignee} size={20} />
                  )}

                  {isEditing ? (
                    <>
                      <Button
                        type="text"
                        size="small"
                        icon={<CheckOutlined />}
                        loading={updateSubTaskMutation.isPending}
                        onClick={() => void handleSaveEdit(subtask)}
                        aria-label="Save sub-task"
                      />
                      <Button
                        type="text"
                        size="small"
                        icon={<CloseOutlined />}
                        onClick={() => {
                          setEditingId(null);
                          setEditingTitle("");
                        }}
                        aria-label="Cancel sub-task edit"
                      />
                    </>
                  ) : (
                    <>
                      <Button
                        type="text"
                        size="small"
                        icon={<EditOutlined />}
                        onClick={() => {
                          setEditingId(subtask.id);
                          setEditingTitle(subtask.title);
                        }}
                        aria-label="Edit sub-task"
                      />
                      <Popconfirm
                        title="Delete this sub-task?"
                        okText="Delete"
                        cancelText="Cancel"
                        okButtonProps={{ danger: true }}
                        onConfirm={() =>
                          deleteSubTaskMutation.mutate(subtask.id)
                        }
                      >
                        <Button
                          type="text"
                          size="small"
                          danger
                          icon={<DeleteOutlined />}
                          aria-label="Delete sub-task"
                        />
                      </Popconfirm>
                    </>
                  )}
                </Space>}
              </div>
            );
          })
        )}
      </div>

      {canManage && <form
        onSubmit={(event) => {
          event.preventDefault();
          event.stopPropagation();
          void addForm.handleSubmit();
        }}
        style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 4 }}
      >
        <addForm.Field name="title">
          {(field) => (
            <Input
              prefix={
                <PlusOutlined style={{ color: "var(--of-on-surface-muted)" }} />
              }
              placeholder="Add sub-task..."
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={(e) => field.handleChange(e.target.value)}
            />
          )}
        </addForm.Field>
        <Button
          type="default"
          htmlType="submit"
          loading={createSubTaskMutation.isPending}
        >
          Add
        </Button>
      </form>}
    </div>
  );
}
