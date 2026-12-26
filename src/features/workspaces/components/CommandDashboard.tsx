"use client";

import { PlusOutlined } from "@ant-design/icons";
import { Alert, Flex, Space, Table, Typography } from "antd";
import type { ColumnsType } from "antd/es/table";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  AppButton,
  AppCard,
  EmptyState,
  KpiCard,
  LoadingSkeleton,
  PageHeader,
  StatusBadge,
} from "@/components/ui";
import { AnalyticsChartsSection } from "@/features/analytics/components/AnalyticsChartsSection";
import {
  useAnalyticsApprovalTime,
  useAnalyticsOverview,
  useAnalyticsWorkload,
} from "@/features/analytics/hooks/use-analytics";
import type { AnalyticsRange } from "@/features/analytics/types/analytics.types";
import {
  getStoredOrgId,
  persistActiveOrgId,
} from "@/features/organizations/api/organizations.api";
import { CreateOrganizationModal } from "@/features/organizations/components/CreateOrganizationModal";
import { useMyOrganizationsQuery } from "@/features/organizations/hooks/use-organizations";
import { parseApiError } from "@/lib/api/client";
import { selectActiveOrgId, setActiveOrgId, useAppDispatch, useAppSelector } from "@/store";
import { orbitflowSpacing, orbitflowTypography } from "@/theme/tokens";
import { useRetryFailed } from "../hooks/use-retry-failed";
import { useCanManageWorkspaces } from "../hooks/use-workspace-access";
import { useWorkspacesQuery } from "../hooks/use-workspaces";
import type { WorkspaceSummary } from "../types/workspaces.types";
import { CreateWorkspaceModal } from "./CreateWorkspaceModal";

const { Text, Title } = Typography;

export function CommandDashboard() {
  const dispatch = useAppDispatch();
  const reduxOrgId = useAppSelector(selectActiveOrgId);
  const [createWorkspaceOpen, setCreateWorkspaceOpen] = useState(false);
  const [createOrgOpen, setCreateOrgOpen] = useState(false);
  const [analyticsRange, setAnalyticsRange] = useState<AnalyticsRange>("30d");

  const orgsQuery = useMyOrganizationsQuery();
  const orgs = orgsQuery.data ?? [];
  const storedOrReduxOrgId = reduxOrgId ?? getStoredOrgId();
  const resolvedOrgId = orgsQuery.isSuccess
    ? (orgs.find((o) => o.id === storedOrReduxOrgId)?.id ??
      orgs[0]?.id ??
      null)
    : (storedOrReduxOrgId ?? null);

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

  const canManage = useCanManageWorkspaces();
  const retryFailed = useRetryFailed();
  const canInvite = canManage && activeOrg?.role !== "PROJECT_MANAGER";

  const workspacesQuery = useWorkspacesQuery(
    { isArchived: false },
    Boolean(resolvedOrgId),
  );
  const workspaces = workspacesQuery.data ?? [];

  const overviewQuery = useAnalyticsOverview(resolvedOrgId, {
    range: analyticsRange,
  });
  const workloadQuery = useAnalyticsWorkload(resolvedOrgId, {
    range: analyticsRange,
  });
  const approvalQuery = useAnalyticsApprovalTime(resolvedOrgId, {
    range: analyticsRange,
  });
  const kpis = overviewQuery.data?.kpis;

  const stats = useMemo(() => {
    const clientWorkspaces = workspaces.filter((w) => w.type === "CLIENT");
    const internalWorkspaces = workspaces.filter((w) => w.type === "INTERNAL");
    const totalProjects = workspaces.reduce(
      (sum, w) => sum + (w._count?.projects ?? 0),
      0,
    );
    return {
      totalWorkspaces: workspaces.length,
      clientCount: clientWorkspaces.length,
      internalCount: internalWorkspaces.length,
      totalProjects,
      clientWorkspaces,
    };
  }, [workspaces]);

  const clientColumns: ColumnsType<WorkspaceSummary> = [
    {
      title: "Client Workspace",
      dataIndex: "name",
      key: "name",
      render: (name: string, record) => (
        <Link
          href={`/workspaces/${record.id}`}
          style={{
            fontWeight: 500,
            color: "var(--of-on-surface)",
          }}
        >
          {name}
        </Link>
      ),
    },
    {
      title: "Type",
      dataIndex: "type",
      key: "type",
      render: (type: "CLIENT" | "INTERNAL") => <StatusBadge status={type} />,
    },
    {
      title: "Monthly Retainer",
      dataIndex: "monthlyRetainerHours",
      key: "monthlyRetainerHours",
      render: (hours: number | null | undefined) => (
        <Text
          style={{
            color: "var(--of-on-surface-secondary)",
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {hours ? `${hours} hrs / mo` : "—"}
        </Text>
      ),
    },
    {
      title: "Projects",
      key: "projects",
      align: "right",
      render: (_, record) => (
        <Text
          style={{
            color: "var(--of-on-surface-muted)",
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {record._count?.projects ?? 0}
        </Text>
      ),
    },
  ];

  if (orgsQuery.isLoading || (resolvedOrgId && workspacesQuery.isLoading)) {
    return <LoadingSkeleton variant="page" rows={5} />;
  }

  const loadError = orgsQuery.error ?? workspacesQuery.error;
  if (loadError) {
    return (
      <Alert
        type="error"
        showIcon
        title="Failed to load the dashboard"
        description={parseApiError(loadError).message}
        action={
          <AppButton size="small" variant="secondary" onClick={retryFailed}>
            Retry
          </AppButton>
        }
      />
    );
  }

  if (!resolvedOrgId) {
    return (
      <>
        <EmptyState
          title="Welcome to OrbitFlow"
          description="Create your first organization to unlock workspaces, projects, and client portals."
          action={
            <AppButton
              variant="primary"
              icon={<PlusOutlined />}
              onClick={() => setCreateOrgOpen(true)}
            >
              Create Organization
            </AppButton>
          }
        />
        <CreateOrganizationModal
          open={createOrgOpen}
          onClose={() => setCreateOrgOpen(false)}
        />
      </>
    );
  }

  return (
    <Flex vertical gap={orbitflowSpacing.gutterLg}>
      <PageHeader
        title="Dashboard"
        subtitle={`Overview of ${activeOrg?.name ?? "your organization"} workspaces, projects, and client retainers.`}
        actions={
          <Space size="small" wrap>
            {canManage ? (
              <AppButton
                variant="secondary"
                icon={<PlusOutlined />}
                onClick={() => setCreateWorkspaceOpen(true)}
              >
                New Workspace
              </AppButton>
            ) : null}
            {canInvite ? (
              <Link href="/settings/members">
                <AppButton variant="primary">Invite Member</AppButton>
              </Link>
            ) : null}
          </Space>
        }
      />

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
          gap: orbitflowSpacing.gutterMd,
        }}
      >
        <KpiCard
          label="Active Projects"
          value={kpis?.activeProjects ?? stats.totalProjects}
          trend={`${kpis?.totalProjects ?? stats.totalProjects} total`}
          trendTone="neutral"
        />
        <KpiCard
          label="Completed Tasks"
          value={kpis?.completedTasks ?? 0}
          trend={`${kpis?.averageCompletionRate ?? 0}% completion`}
          trendTone="positive"
        />
        <KpiCard
          label="Overdue Tasks"
          value={kpis?.overdueTasks ?? 0}
          trend={`${kpis?.totalTasks ?? 0} total tasks`}
          trendTone={(kpis?.overdueTasks ?? 0) > 0 ? "error" : "neutral"}
        />
        <KpiCard
          label="Pending Deliverables"
          value={kpis?.pendingDeliverables ?? 0}
          trend={`${stats.totalWorkspaces} workspaces`}
          trendTone="neutral"
        />
      </div>

      <AnalyticsChartsSection
        range={analyticsRange}
        onRangeChange={setAnalyticsRange}
        overview={overviewQuery.data}
        overviewLoading={overviewQuery.isLoading}
        overviewError={overviewQuery.error}
        workload={workloadQuery.data ?? []}
        workloadLoading={workloadQuery.isLoading}
        workloadError={workloadQuery.error}
        approvalTime={approvalQuery.data}
        approvalLoading={approvalQuery.isLoading}
        approvalError={approvalQuery.error}
      />

      <div className="of-grid-2">
        <AppCard padding="lg" style={{ padding: 0, overflow: "hidden" }}>
          <Flex
            justify="space-between"
            align="center"
            style={{
              padding: `${orbitflowSpacing.gutterMd}px ${orbitflowSpacing.gutterLg}px`,
              borderBottom: "1px solid var(--of-border)",
            }}
          >
            <Title
              level={5}
              style={{ margin: 0, color: "var(--of-on-surface)" }}
            >
              Client Retainer Workspaces
            </Title>
            <Link
              href="/workspaces"
              style={{
                fontSize: orbitflowTypography.scale.labelSm.fontSize,
                color: "var(--of-primary)",
              }}
            >
              View all →
            </Link>
          </Flex>

          <Table<WorkspaceSummary>
            rowKey="id"
            columns={clientColumns}
            dataSource={stats.clientWorkspaces}
            pagination={false}
            locale={{ emptyText: "No client workspaces yet." }}
          />
        </AppCard>

        <AppCard padding="lg">
          <Flex vertical gap={orbitflowSpacing.gutterMd}>
            <Flex justify="space-between" align="center">
              <Title
                level={5}
                style={{ margin: 0, color: "var(--of-on-surface)" }}
              >
                Recent Workspaces
              </Title>
              <Link
                href="/workspaces"
                style={{
                  fontSize: orbitflowTypography.scale.labelSm.fontSize,
                  color: "var(--of-primary)",
                }}
              >
                Directory →
              </Link>
            </Flex>

            {workspaces.length === 0 ? (
              <Text style={{ color: "var(--of-on-surface-muted)" }}>
                {canManage
                  ? "No workspaces created yet. Click “New Workspace” to get started."
                  : "You have not been added to a workspace yet."}
              </Text>
            ) : (
              <Space
                orientation="vertical"
                size={orbitflowSpacing.gutterSm}
                style={{ width: "100%" }}
              >
                {workspaces.slice(0, 5).map((ws) => (
                  <Flex
                    key={ws.id}
                    justify="space-between"
                    align="center"
                    style={{
                      paddingBlock: orbitflowSpacing.gutterXs,
                      borderBottom: "1px solid var(--of-border-subtle)",
                    }}
                  >
                    <Flex vertical>
                      <Flex align="center" gap={8}>
                        <Text
                          style={{
                            fontWeight: 500,
                            color: "var(--of-on-surface)",
                          }}
                        >
                          {ws.name}
                        </Text>
                        <StatusBadge status={ws.type} />
                      </Flex>
                      <Text
                        style={{
                          fontSize: 12,
                          color: "var(--of-on-surface-muted)",
                        }}
                      >
                        {ws._count?.members ?? 0} members ·{" "}
                        {ws._count?.projects ?? 0} projects
                      </Text>
                    </Flex>
                    <Link
                      href={`/workspaces/${ws.id}`}
                      style={{
                        fontSize:
                          orbitflowTypography.scale.bodyMdMedium.fontSize,
                        fontWeight:
                          orbitflowTypography.scale.bodyMdMedium.fontWeight,
                        color: "var(--of-primary)",
                        whiteSpace: "nowrap",
                      }}
                    >
                      Open →
                    </Link>
                  </Flex>
                ))}
              </Space>
            )}
          </Flex>
        </AppCard>
      </div>

      <CreateWorkspaceModal
        open={createWorkspaceOpen}
        onClose={() => setCreateWorkspaceOpen(false)}
      />
    </Flex>
  );
}
