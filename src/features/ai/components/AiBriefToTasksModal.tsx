"use client";

import {
  ArrowLeftOutlined,
  CheckOutlined,
  DeleteOutlined,
  PlusOutlined,
  ThunderboltOutlined,
} from "@ant-design/icons";
import {
  Alert,
  App,
  Checkbox,
  Flex,
  Input,
  InputNumber,
  Modal,
  Select,
  Space,
  Tag,
  Typography,
} from "antd";
import { useState } from "react";
import {
  AppButton,
  AppCard,
  LoadingSkeleton,
  StatusBadge,
} from "@/components/ui";
import { TASK_PRIORITIES, type TaskPriority } from "@/features/tasks/types/tasks.types";
import { parseApiError } from "@/lib/api/client";
import { orbitflowSpacing } from "@/theme/tokens";
import {
  useCommitDraftTasksMutation,
  useDecomposeBriefMutation,
} from "../hooks/use-ai";
import type { DraftTaskItem } from "../types/ai.types";

const { Text } = Typography;

interface SelectableDraftTask extends DraftTaskItem {
  localId: string;
  selected: boolean;
}

interface AiBriefToTasksModalProps {
  open: boolean;
  projectId: string;
  onClose: () => void;
}

export function AiBriefToTasksModal({
  open,
  projectId,
  onClose,
}: AiBriefToTasksModalProps) {
  const { message } = App.useApp();
  const [stage, setStage] = useState<"input" | "review">("input");
  const [rawBrief, setRawBrief] = useState("");
  const [drafts, setDrafts] = useState<SelectableDraftTask[]>([]);
  const [fromCache, setFromCache] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const decomposeMutation = useDecomposeBriefMutation();
  const commitMutation = useCommitDraftTasksMutation();

  const handleClose = () => {
    setErrorMsg(null);
    onClose();
  };

  const handleGenerate = async () => {
    const trimmed = rawBrief.trim();
    if (trimmed.length < 20) {
      setErrorMsg("Please enter at least 20 characters describing the brief.");
      return;
    }

    setErrorMsg(null);
    try {
      const res = await decomposeMutation.mutateAsync({
        projectId,
        rawBrief: trimmed,
      });
      const items = res?.data?.draftTasks ?? [];
      setDrafts(
        items.map((item, idx) => ({
          ...item,
          description: item.description ?? "",
          subtasks: item.subtasks ?? [],
          localId: `draft-${Date.now()}-${idx}`,
          selected: true,
        })),
      );
      setFromCache(Boolean(res?.data?.fromCache));
      setStage("review");
    } catch (error) {
      setErrorMsg(parseApiError(error).message);
    }
  };

  const updateDraft = (
    localId: string,
    patch: Partial<SelectableDraftTask>,
  ) => {
    setDrafts((prev) =>
      prev.map((item) =>
        item.localId === localId ? { ...item, ...patch } : item,
      ),
    );
  };

  const updateSubtask = (localId: string, subIdx: number, title: string) => {
    setDrafts((prev) =>
      prev.map((item) => {
        if (item.localId !== localId) return item;
        const nextSubtasks = item.subtasks.map((sub, idx) =>
          idx === subIdx ? { ...sub, title } : sub,
        );
        return { ...item, subtasks: nextSubtasks };
      }),
    );
  };

  const removeSubtask = (localId: string, subIdx: number) => {
    setDrafts((prev) =>
      prev.map((item) => {
        if (item.localId !== localId) return item;
        return {
          ...item,
          subtasks: item.subtasks.filter((_, idx) => idx !== subIdx),
        };
      }),
    );
  };

  const addSubtask = (localId: string) => {
    setDrafts((prev) =>
      prev.map((item) => {
        if (item.localId !== localId) return item;
        return {
          ...item,
          subtasks: [...item.subtasks, { title: "New subtask" }],
        };
      }),
    );
  };

  const selectedDrafts = drafts.filter((d) => d.selected && d.title.trim());

  const handleCommit = async () => {
    if (selectedDrafts.length === 0) {
      setErrorMsg("Select at least one task with a title to save.");
      return;
    }

    setErrorMsg(null);
    try {
      const res = await commitMutation.mutateAsync({
        projectId,
        tasks: selectedDrafts.map((d) => ({
          title: d.title.trim(),
          description: d.description.trim(),
          priority: d.priority,
          ...(typeof d.estimatedHours === "number"
            ? { estimatedHours: d.estimatedHours }
            : {}),
          subtasks: d.subtasks
            .filter((s) => s.title.trim().length > 0)
            .map((s) => ({ title: s.title.trim() })),
        })),
      });
      const count = res?.data?.createdCount ?? selectedDrafts.length;
      message.success(`Added ${count} AI tasks to the board`);
      setStage("input");
      setRawBrief("");
      setDrafts([]);
      handleClose();
    } catch (error) {
      setErrorMsg(parseApiError(error).message);
    }
  };

  return (
    <Modal
      open={open}
      onCancel={handleClose}
      title={
        <Flex align="center" gap={8}>
          <ThunderboltOutlined style={{ color: "var(--of-primary)" }} />
          <span>AI Brief-to-Tasks</span>
        </Flex>
      }
      width={760}
      footer={null}
      centered
      destroyOnHidden
    >
      <Flex
        vertical
        gap={orbitflowSpacing.gutterMd}
        style={{ marginTop: orbitflowSpacing.gutterSm }}
      >
        {errorMsg && (
          <Alert
            type="error"
            showIcon
            title={errorMsg}
            closable
            onClose={() => setErrorMsg(null)}
          />
        )}

        {stage === "input" ? (
          <>
            <Text type="secondary" style={{ fontSize: 13 }}>
              Paste a client brief or project scope below. Gemini will decompose
              it into structured draft tasks and sub-task checklists for review.
            </Text>

            <Input.TextArea
              rows={7}
              maxLength={6000}
              showCount
              placeholder="Paste client requirements, deliverables, milestones, or scope notes (20–6000 characters)..."
              value={rawBrief}
              onChange={(e) => setRawBrief(e.target.value)}
              disabled={decomposeMutation.isPending}
            />

            {decomposeMutation.isPending && (
              <LoadingSkeleton variant="card" rows={3} />
            )}

            <Flex justify="flex-end" gap={orbitflowSpacing.gutterSm}>
              <AppButton variant="secondary" onClick={handleClose}>
                Cancel
              </AppButton>
              <AppButton
                variant="primary"
                icon={<ThunderboltOutlined />}
                loading={decomposeMutation.isPending}
                onClick={() => void handleGenerate()}
              >
                Generate Draft Tasks
              </AppButton>
            </Flex>
          </>
        ) : (
          <>
            <Flex
              justify="space-between"
              align="center"
              wrap="wrap"
              gap={orbitflowSpacing.gutterSm}
            >
              <Space size={8} wrap>
                <StatusBadge
                  status="CHANGES_REQUESTED"
                  label="Draft Mode — not saved to board yet"
                />
                {fromCache && <Tag color="blue">Cached</Tag>}
              </Space>
              <Text type="secondary" style={{ fontSize: 12 }}>
                {selectedDrafts.length} of {drafts.length} selected
              </Text>
            </Flex>

            <div
              style={{
                maxHeight: 420,
                overflowY: "auto",
                display: "flex",
                flexDirection: "column",
                gap: orbitflowSpacing.gutterSm,
                paddingRight: 4,
              }}
            >
              {drafts.map((task) => (
                <AppCard key={task.localId} padding="md">
                  <Flex vertical gap={orbitflowSpacing.gutterSm}>
                    <Flex align="center" gap={8} wrap="wrap">
                      <Checkbox
                        checked={task.selected}
                        onChange={(e) =>
                          updateDraft(task.localId, {
                            selected: e.target.checked,
                          })
                        }
                      />
                      <Input
                        value={task.title}
                        placeholder="Task title"
                        onChange={(e) =>
                          updateDraft(task.localId, { title: e.target.value })
                        }
                        style={{ flex: "1 1 260px", fontWeight: 500 }}
                      />
                      <Select
                        value={task.priority}
                        onChange={(val) =>
                          updateDraft(task.localId, {
                            priority: val as TaskPriority,
                          })
                        }
                        options={TASK_PRIORITIES.map((p) => ({
                          label: p,
                          value: p,
                        }))}
                        style={{ width: 115 }}
                      />
                      <InputNumber
                        min={0.25}
                        max={500}
                        step={0.5}
                        placeholder="Est. hrs"
                        value={task.estimatedHours}
                        onChange={(val) =>
                          updateDraft(task.localId, {
                            estimatedHours:
                              typeof val === "number" ? val : undefined,
                          })
                        }
                        style={{ width: 95 }}
                      />
                    </Flex>

                    <Input.TextArea
                      rows={2}
                      value={task.description}
                      placeholder="Concise task description..."
                      onChange={(e) =>
                        updateDraft(task.localId, {
                          description: e.target.value,
                        })
                      }
                    />

                    <Flex vertical gap={6} style={{ paddingLeft: 24 }}>
                      <Flex justify="space-between" align="center">
                        <Text type="secondary" style={{ fontSize: 12 }}>
                          Subtasks ({task.subtasks.length})
                        </Text>
                        <AppButton
                          variant="ghost"
                          size="small"
                          icon={<PlusOutlined />}
                          onClick={() => addSubtask(task.localId)}
                        >
                          Add Subtask
                        </AppButton>
                      </Flex>

                      {task.subtasks.map((sub, subIdx) => (
                        <Flex key={`${task.localId}-sub-${subIdx}`} gap={6}>
                          <Input
                            size="small"
                            value={sub.title}
                            onChange={(e) =>
                              updateSubtask(
                                task.localId,
                                subIdx,
                                e.target.value,
                              )
                            }
                          />
                          <AppButton
                            variant="ghost"
                            size="small"
                            icon={<DeleteOutlined />}
                            onClick={() => removeSubtask(task.localId, subIdx)}
                            style={{ color: "var(--of-error-fg)" }}
                          />
                        </Flex>
                      ))}
                    </Flex>
                  </Flex>
                </AppCard>
              ))}
            </div>

            <Flex
              justify="space-between"
              align="center"
              wrap="wrap"
              gap={orbitflowSpacing.gutterSm}
            >
              <AppButton
                variant="secondary"
                icon={<ArrowLeftOutlined />}
                onClick={() => {
                  setErrorMsg(null);
                  setStage("input");
                }}
              >
                Back / Edit Brief
              </AppButton>
              <AppButton
                variant="primary"
                icon={<CheckOutlined />}
                loading={commitMutation.isPending}
                disabled={selectedDrafts.length === 0}
                onClick={() => void handleCommit()}
              >
                Save Selected Tasks to Board ({selectedDrafts.length})
              </AppButton>
            </Flex>
          </>
        )}
      </Flex>
    </Modal>
  );
}
