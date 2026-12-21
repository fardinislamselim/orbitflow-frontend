"use client";

import { PlusOutlined, SearchOutlined } from "@ant-design/icons";
import { Checkbox, Flex, Input, Progress, Typography } from "antd";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  AppButton,
  AppCard,
  EmptyState,
  LoadingSkeleton,
  PageHeader,
  StatusBadge,
} from "@/components/ui";
import {
  getStoredOrgId,
  persistActiveOrgId,
} from "@/features/organizations/api/organizations.api";
import { useMyOrganizationsQuery } from "@/features/organizations/hooks/use-organizations";
import { selectActiveOrgId, setActiveOrgId, useAppDispatch, useAppSelector } from "@/store";
import { orbitflowRadius, orbitflowSpacing, orbitflowTypography } from "@/theme/tokens";
import { useWorkspacesQuery } from "../hooks/use-workspaces";
import type { WorkspaceType } from "../types/workspaces.types";
import { CreateWorkspaceModal } from "./CreateWorkspaceModal";

const { Text } = Typography;

type FilterTab = "ALL" | WorkspaceType;

export function WorkspacesDirectory() {
  const dispatch = useAppDispatch();
  const reduxOrgId = useAppSelector(selectActiveOrgId);

  const [typeFilter, setTypeFilter] = useState<FilterTab>("ALL");
  const [search, setSearch] = useState("");
  const [showArchived, setShowArchived] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);

  const orgsQuery = useMyOrganizationsQuery();
  const orgs = orgsQuery.data ?? [];
  const resolvedOrgId =
    reduxOrgId ?? getStoredOrgId() ?? orgs[0]?.id ?? null;

  useEffect(() => {
    if (resolvedOrgId && resolvedOrgId !== reduxOrgId) {
      persistActiveOrgId(resolvedOrgId);
      dispatch(setActiveOrgId(resolvedOrgId));
    }
  }, [resolvedOrgId, reduxOrgId, dispatch]);

  const activeOrg = useMemo(
    () => orgs.find((o) => o.id === resolvedOrgId) ?? orgs[0] ?? null,
    [orgs, resolvedOrgId],
  );

  const canManage =
    !activeOrg?.role ||
    activeOrg.role === "ORG_ADMIN" ||
    activeOrg.role === "PROJECT_MANAGER";

  const workspacesQuery = useWorkspacesQuery(
    {
      type: typeFilter === "ALL" ? undefined : typeFilter,
      search: search.trim() || undefined,
      isArchived: showArchived,
    },
    Boolean(resolvedOrgId),
  );

  const workspaces = workspacesQuery.data ?? [];

  return (
    <Flex vertical gap={orbitflowSpacing.gutterLg}>
      <PageHeader
        title="Workspaces"
        subtitle="Organize internal teams and client collaborations separately."
        actions={
          canManage && resolvedOrgId ? (
            <AppButton
              variant="primary"
              icon={<PlusOutlined />}
              onClick={() => setCreateOpen(true)}
            >
              New Workspace
            </AppButton>
          ) : undefined
        }
      />

      <Flex
        justify="space-between"
        align="center"
        wrap="wrap"
        gap={orbitflowSpacing.gutterMd}
      >
        <div
          role="tablist"
          aria-label="Filter workspaces by type"
          style={{
            display: "inline-flex",
            alignItems: "center",
            padding: 4,
            borderRadius: orbitflowRadius.md,
            backgroundColor: "var(--of-surface-card)",
            border: "1px solid var(--of-border)",
            gap: 4,
          }}
        >
          {(["ALL", "INTERNAL", "CLIENT"] as const).map((tab) => {
            const isSelected = typeFilter === tab;
            return (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setTypeFilter(tab)}
                style={{
                  padding: "4px 10px",
                  borderRadius: orbitflowRadius.sm,
                  border: "none",
                  cursor: "pointer",
                  fontSize: orbitflowTypography.scale.labelSm.fontSize,
                  fontWeight: orbitflowTypography.scale.labelSm.fontWeight,
                  backgroundColor: isSelected
                    ? "var(--of-internal-bg)"
                    : "transparent",
                  color: isSelected
                    ? "var(--of-internal-fg)"
                    : "var(--of-on-surface-secondary)",
                }}
              >
                {tab === "ALL" ? "All" : tab}
              </button>
            );
          })}
        </div>

        <Flex align="center" gap={orbitflowSpacing.gutterMd} wrap="wrap">
          <Input
            allowClear
            prefix={
              <SearchOutlined style={{ color: "var(--of-on-surface-muted)" }} />
            }
            placeholder="Search workspaces..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ width: 240 }}
          />
          <Checkbox
            checked={showArchived}
            onChange={(e) => setShowArchived(e.target.checked)}
          >
            <Text style={{ color: "var(--of-on-surface-secondary)" }}>
              Show Archived
            </Text>
          </Checkbox>
        </Flex>
      </Flex>

      {orgsQuery.isLoading || workspacesQuery.isLoading ? (
        <div className="of-grid-3">
          <LoadingSkeleton variant="card" />
          <LoadingSkeleton variant="card" />
          <LoadingSkeleton variant="card" />
        </div>
      ) : !resolvedOrgId ? (
        <EmptyState
          title="No organization selected"
          description="Create or select an organization in Settings to start creating workspaces."
          action={
            <Link href="/settings">
              <AppButton variant="primary">Go to Settings</AppButton>
            </Link>
          }
        />
      ) : workspaces.length === 0 ? (
        <EmptyState
          title="No workspaces found"
          description={
            search.trim() || typeFilter !== "ALL" || showArchived
              ? "Try adjusting your search or workspace filters."
              : "Create your first workspace to organize projects and team members."
          }
          action={
            canManage ? (
              <AppButton
                variant="primary"
                icon={<PlusOutlined />}
                onClick={() => setCreateOpen(true)}
              >
                New Workspace
              </AppButton>
            ) : undefined
          }
        />
      ) : (
        <div className="of-grid-3">
          {workspaces.map((ws) => (
            <AppCard
              key={ws.id}
              padding="lg"
              style={{
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                gap: orbitflowSpacing.gutterMd,
                height: "100%",
              }}
            >
              <Flex vertical gap={orbitflowSpacing.gutterSm}>
                <Flex justify="space-between" align="flex-start" gap={8}>
                  <Text
                    style={{
                      fontSize: orbitflowTypography.scale.titleMd.fontSize,
                      fontWeight: orbitflowTypography.scale.titleMd.fontWeight,
                      color: "var(--of-on-surface)",
                    }}
                  >
                    {ws.name}
                  </Text>
                  <StatusBadge status={ws.type} />
                </Flex>

                <Text
                  style={{
                    fontSize: orbitflowTypography.scale.bodyMd.fontSize,
                    color: "var(--of-on-surface-secondary)",
                  }}
                >
                  {ws.description || "No description provided."}
                </Text>

                {ws.type === "CLIENT" && ws.monthlyRetainerHours ? (
                  <Flex
                    vertical
                    gap={4}
                    style={{ marginTop: orbitflowSpacing.gutterXs }}
                  >
                    <Flex justify="space-between">
                      <Text
                        style={{
                          fontSize: 12,
                          color: "var(--of-on-surface-muted)",
                        }}
                      >
                        Monthly Retainer
                      </Text>
                      <Text
                        style={{
                          fontSize: 12,
                          color: "var(--of-on-surface-secondary)",
                          fontVariantNumeric: "tabular-nums",
                        }}
                      >
                        {ws.monthlyRetainerHours} hrs / mo
                      </Text>
                    </Flex>
                    <Progress
                      percent={100}
                      showInfo={false}
                      size="small"
                      strokeColor="var(--of-primary)"
                    />
                  </Flex>
                ) : null}
              </Flex>

              <Flex
                justify="space-between"
                align="center"
                style={{
                  paddingTop: orbitflowSpacing.gutterSm,
                  borderTop: "1px solid var(--of-border-subtle)",
                }}
              >
                <Text
                  style={{
                    fontSize: 12,
                    color: "var(--of-on-surface-muted)",
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {ws._count?.members ?? 0} members · {ws._count?.projects ?? 0}{" "}
                  projects
                </Text>
                <Link
                  href={`/workspaces/${ws.id}`}
                  style={{
                    fontSize: orbitflowTypography.scale.bodyMdMedium.fontSize,
                    fontWeight:
                      orbitflowTypography.scale.bodyMdMedium.fontWeight,
                    color: "var(--of-primary)",
                    whiteSpace: "nowrap",
                  }}
                >
                  Open →
                </Link>
              </Flex>
            </AppCard>
          ))}
        </div>
      )}

      <CreateWorkspaceModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
      />
    </Flex>
  );
}
