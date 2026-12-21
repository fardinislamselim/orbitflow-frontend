"use client";

import { DeleteOutlined, LinkOutlined, PlusOutlined } from "@ant-design/icons";
import { Button, Flex, Select, Space, Typography } from "antd";
import Link from "next/link";
import { useMemo, useState } from "react";
import { AppButton, AppCard } from "@/components/ui";
import { useMyOrganizationsQuery } from "@/features/organizations/hooks/use-organizations";
import { selectActiveOrgId, useAppSelector } from "@/store";
import { orbitflowRadius, orbitflowSpacing } from "@/theme/tokens";
import {
  useAddTaskDependency,
  useProjectTasks,
  useRemoveTaskDependency,
} from "../hooks";
import type { Task } from "../types/tasks.types";
import { TaskStatusBadge } from "./TaskBadges";

const { Text } = Typography;

const MANAGER_ROLES = new Set(["ORG_ADMIN", "PROJECT_MANAGER", "SUPER_ADMIN"]);

export function TaskDependenciesSection({ task }: { task: Task }) {
  const activeOrgId = useAppSelector(selectActiveOrgId);
  const orgsQuery = useMyOrganizationsQuery();
  const activeOrg = (orgsQuery.data ?? []).find((o) => o.id === activeOrgId);
  const effectiveRole = activeOrg?.role;
  const canManage = effectiveRole ? MANAGER_ROLES.has(effectiveRole) : false;

  const [selectedBlockerId, setSelectedBlockerId] = useState<string | null>(
    null,
  );

  const projectTasksQuery = useProjectTasks(task.projectId, {
    page: 1,
    limit: 100,
  });

  const addDependencyMutation = useAddTaskDependency(task.id);
  const removeDependencyMutation = useRemoveTaskDependency(task.id);

  const dependencies = task.dependencies ?? [];
  const dependents = task.dependents ?? [];

  const existingBlockerIds = useMemo(
    () => new Set(dependencies.map((d) => d.dependsOnTaskId)),
    [dependencies],
  );

  const candidateOptions = useMemo(() => {
    const allTasks = projectTasksQuery.data?.data ?? [];
    return allTasks
      .filter((t) => t.id !== task.id && !existingBlockerIds.has(t.id))
      .map((t) => ({
        label: t.title,
        value: t.id,
      }));
  }, [projectTasksQuery.data, task.id, existingBlockerIds]);

  const handleAdd = async () => {
    if (!selectedBlockerId) return;
    await addDependencyMutation.mutateAsync({
      dependsOnTaskId: selectedBlockerId,
      dependencyType: "FINISH_TO_START",
    });
    setSelectedBlockerId(null);
  };

  return (
    <AppCard padding="md">
      <Flex vertical gap={orbitflowSpacing.gutterSm}>
        <Space size={6}>
          <LinkOutlined style={{ color: "var(--of-primary)" }} />
          <Text strong style={{ fontSize: 13 }}>
            Dependencies
          </Text>
        </Space>

        <Flex vertical gap={6}>
          <Text type="secondary" style={{ fontSize: 12 }}>
            Blocked By ({dependencies.length})
          </Text>
          {dependencies.length === 0 ? (
            <Text type="secondary" style={{ fontSize: 12 }}>
              No blocking tasks.
            </Text>
          ) : (
            dependencies.map((dep) => (
              <Flex
                key={dep.id}
                justify="space-between"
                align="center"
                gap={8}
                style={{
                  padding: "6px 8px",
                  borderRadius: orbitflowRadius.sm,
                  border: "1px solid var(--of-border)",
                  backgroundColor: "var(--of-surface)",
                }}
              >
                <Space size={6} style={{ minWidth: 0 }}>
                  {dep.dependsOnTask ? (
                    <TaskStatusBadge status={dep.dependsOnTask.status} />
                  ) : null}
                  <Link
                    href={`/projects/${task.projectId}/tasks/${dep.dependsOnTaskId}`}
                    style={{
                      fontSize: 12,
                      fontWeight: 500,
                      color: "var(--of-on-surface)",
                    }}
                  >
                    {dep.dependsOnTask?.title ?? dep.dependsOnTaskId}
                  </Link>
                </Space>
                {canManage ? (
                  <Button
                    size="small"
                    type="text"
                    danger
                    icon={<DeleteOutlined />}
                    aria-label="Remove blocker"
                    loading={removeDependencyMutation.isPending}
                    onClick={() =>
                      void removeDependencyMutation.mutateAsync(dep.id)
                    }
                  />
                ) : null}
              </Flex>
            ))
          )}
        </Flex>

        {dependents.length > 0 ? (
          <Flex vertical gap={6}>
            <Text type="secondary" style={{ fontSize: 12 }}>
              Blocking ({dependents.length})
            </Text>
            {dependents.map((dep) => (
              <Flex
                key={dep.id}
                align="center"
                gap={6}
                style={{
                  padding: "6px 8px",
                  borderRadius: orbitflowRadius.sm,
                  border: "1px solid var(--of-border)",
                  backgroundColor: "var(--of-surface)",
                }}
              >
                {dep.task ? <TaskStatusBadge status={dep.task.status} /> : null}
                <Link
                  href={`/projects/${task.projectId}/tasks/${dep.taskId}`}
                  style={{
                    fontSize: 12,
                    fontWeight: 500,
                    color: "var(--of-on-surface)",
                  }}
                >
                  {dep.task?.title ?? dep.taskId}
                </Link>
              </Flex>
            ))}
          </Flex>
        ) : null}

        {canManage ? (
          <Flex gap={6} align="center" style={{ marginTop: 4 }}>
            <Select
              showSearch
              allowClear
              optionFilterProp="label"
              placeholder="Select blocking task..."
              value={selectedBlockerId ?? undefined}
              loading={projectTasksQuery.isLoading}
              onChange={(val) => setSelectedBlockerId(val ?? null)}
              options={candidateOptions}
              style={{ flex: 1, minWidth: 0 }}
              size="small"
            />
            <AppButton
              size="small"
              variant="secondary"
              icon={<PlusOutlined />}
              disabled={!selectedBlockerId}
              loading={addDependencyMutation.isPending}
              onClick={() => void handleAdd()}
            >
              Add
            </AppButton>
          </Flex>
        ) : null}
      </Flex>
    </AppCard>
  );
}
