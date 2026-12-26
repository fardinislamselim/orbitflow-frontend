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
  const [blockerSearch, setBlockerSearch] = useState("");
  const [blockerPage, setBlockerPage] = useState(1);

  const projectTasksQuery = useProjectTasks(task.projectId, {
    page: blockerPage,
    limit: 50,
    search: blockerSearch.trim() || undefined,
  });
  const blockerMeta = projectTasksQuery.data?.meta;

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
          <Flex vertical gap={6} style={{ marginTop: 4 }}>
            <Flex gap={6} align="center">
              <Select
                showSearch
                allowClear
                filterOption={false}
                placeholder="Search blocking task..."
                value={selectedBlockerId ?? undefined}
                loading={projectTasksQuery.isLoading || projectTasksQuery.isFetching}
                onSearch={(val) => {
                  setBlockerPage(1);
                  setBlockerSearch(val);
                }}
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
            {blockerMeta && blockerMeta.total > blockerMeta.limit ? (
              <Flex justify="space-between" align="center">
                <Text type="secondary" style={{ fontSize: 11 }}>
                  Page {blockerMeta.page} of{" "}
                  {Math.max(1, Math.ceil(blockerMeta.total / blockerMeta.limit))}
                </Text>
                <Space size={4}>
                  <Button
                    size="small"
                    disabled={blockerPage <= 1}
                    onClick={() => setBlockerPage((p) => Math.max(1, p - 1))}
                  >
                    Prev
                  </Button>
                  <Button
                    size="small"
                    disabled={
                      blockerPage >=
                      Math.max(1, Math.ceil(blockerMeta.total / blockerMeta.limit))
                    }
                    onClick={() => setBlockerPage((p) => p + 1)}
                  >
                    Next
                  </Button>
                </Space>
              </Flex>
            ) : null}
          </Flex>
        ) : null}
      </Flex>
    </AppCard>
  );
}
