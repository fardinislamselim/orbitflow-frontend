"use client";

import { SearchOutlined } from "@ant-design/icons";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { App, Flex, Input, Table, Typography } from "antd";
import type { ColumnsType } from "antd/es/table";
import { useState } from "react";
import {
  AppButton,
  AppCard,
  ConfirmModal,
  KpiCard,
  LoadingSkeleton,
  PageHeader,
  StatusBadge,
} from "@/components/ui";
import { parseApiError } from "@/lib/api/client";
import { orbitflowSpacing } from "@/theme/tokens";
import {
  adminApi,
  type AdminOrganization,
  type AdminUser,
} from "../api/admin.api";

const { Text, Title } = Typography;

export function AdminConsoleView() {
  const { message } = App.useApp();
  const queryClient = useQueryClient();

  const [orgSearch, setOrgSearch] = useState("");
  const [userSearch, setUserSearch] = useState("");
  const [archiveTarget, setArchiveTarget] = useState<AdminOrganization | null>(
    null,
  );

  const overviewQuery = useQuery({
    queryKey: ["admin", "overview"] as const,
    queryFn: () => adminApi.getOverview(),
    select: (res) => res.data,
  });

  const orgsQuery = useQuery({
    queryKey: ["admin", "organizations", orgSearch] as const,
    queryFn: () => adminApi.listOrganizations(orgSearch),
    select: (res) => res.data ?? [],
  });

  const usersQuery = useQuery({
    queryKey: ["admin", "users", userSearch] as const,
    queryFn: () => adminApi.listUsers(userSearch),
    select: (res) => res.data ?? [],
  });

  const archiveMutation = useMutation({
    mutationFn: ({ orgId, isArchived }: { orgId: string; isArchived: boolean }) =>
      adminApi.archiveOrganization(orgId, isArchived),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["admin"] });
      message.success("Organization status updated");
      setArchiveTarget(null);
    },
    onError: (err) => {
      message.error(parseApiError(err).message);
    },
  });

  const orgColumns: ColumnsType<AdminOrganization> = [
    {
      title: "Organization",
      key: "name",
      render: (_, record) => (
        <Flex vertical>
          <Text style={{ fontWeight: 500, color: "var(--of-on-surface)" }}>
            {record.name}
          </Text>
          <Text style={{ fontSize: 12, color: "var(--of-on-surface-muted)" }}>
            {record.slug}
          </Text>
        </Flex>
      ),
    },
    {
      title: "Plan",
      key: "plan",
      render: (_, record) => (
        <StatusBadge
          status={record.subscription?.plan === "PRO" ? "CLIENT" : "INTERNAL"}
          label={record.subscription?.plan ?? "FREE"}
        />
      ),
    },
    {
      title: "Members",
      key: "members",
      render: (_, record) => (
        <Text style={{ fontVariantNumeric: "tabular-nums" }}>
          {record._count.members}
        </Text>
      ),
    },
    {
      title: "Status",
      key: "status",
      render: (_, record) => (
        <StatusBadge status={record.isArchived ? "ARCHIVED" : "ACTIVE"} />
      ),
    },
    {
      title: "Actions",
      key: "actions",
      align: "right",
      render: (_, record) => (
        <AppButton
          variant={record.isArchived ? "secondary" : "destructive"}
          size="small"
          onClick={() => setArchiveTarget(record)}
        >
          {record.isArchived ? "Restore" : "Archive"}
        </AppButton>
      ),
    },
  ];

  const userColumns: ColumnsType<AdminUser> = [
    {
      title: "User",
      key: "user",
      render: (_, record) => (
        <Flex vertical>
          <Text style={{ fontWeight: 500, color: "var(--of-on-surface)" }}>
            {record.name}
          </Text>
          <Text style={{ fontSize: 12, color: "var(--of-on-surface-muted)" }}>
            {record.email}
          </Text>
        </Flex>
      ),
    },
    {
      title: "Platform Role",
      dataIndex: "role",
      key: "role",
      render: (role: string) => (
        <StatusBadge
          status={role === "SUPER_ADMIN" ? "URGENT" : "INTERNAL"}
          label={role}
        />
      ),
    },
    {
      title: "Verified",
      dataIndex: "emailVerified",
      key: "emailVerified",
      render: (verified: boolean) => (
        <StatusBadge
          status={verified ? "APPROVED" : "CHANGES_REQUESTED"}
          label={verified ? "VERIFIED" : "PENDING"}
        />
      ),
    },
  ];

  if (overviewQuery.isLoading) {
    return <LoadingSkeleton variant="page" rows={6} />;
  }

  const overview = overviewQuery.data;

  return (
    <Flex vertical gap={orbitflowSpacing.gutterLg}>
      <PageHeader
        title="Platform Console"
        subtitle="Global platform metrics, tenant organizations, and user accounts."
      />

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
          gap: orbitflowSpacing.gutterMd,
        }}
      >
        <KpiCard
          label="Organizations"
          value={overview?.totalOrganizations ?? 0}
          trend="Tenants"
          trendTone="neutral"
        />
        <KpiCard
          label="Registered Users"
          value={overview?.totalUsers ?? 0}
          trend="Platform"
          trendTone="neutral"
        />
        <KpiCard
          label="Active Workspaces"
          value={overview?.totalWorkspaces ?? 0}
          trend="All Orgs"
          trendTone="neutral"
        />
        <KpiCard
          label="PRO Subscriptions"
          value={overview?.proSubscriptions ?? 0}
          trend="Active"
          trendTone="positive"
        />
      </div>

      <AppCard padding="lg" style={{ padding: 0, overflow: "hidden" }}>
        <Flex
          justify="space-between"
          align="center"
          wrap="wrap"
          gap={orbitflowSpacing.gutterSm}
          style={{
            padding: `${orbitflowSpacing.gutterMd}px ${orbitflowSpacing.gutterLg}px`,
            borderBottom: "1px solid var(--of-border)",
          }}
        >
          <Title level={5} style={{ margin: 0, color: "var(--of-on-surface)" }}>
            Organizations
          </Title>
          <Input
            allowClear
            prefix={
              <SearchOutlined style={{ color: "var(--of-on-surface-muted)" }} />
            }
            placeholder="Search organizations..."
            value={orgSearch}
            onChange={(e) => setOrgSearch(e.target.value)}
            style={{ width: 240 }}
          />
        </Flex>
        <Table<AdminOrganization>
          rowKey="id"
          columns={orgColumns}
          dataSource={orgsQuery.data ?? []}
          loading={orgsQuery.isLoading}
          pagination={false}
        />
      </AppCard>

      <AppCard padding="lg" style={{ padding: 0, overflow: "hidden" }}>
        <Flex
          justify="space-between"
          align="center"
          wrap="wrap"
          gap={orbitflowSpacing.gutterSm}
          style={{
            padding: `${orbitflowSpacing.gutterMd}px ${orbitflowSpacing.gutterLg}px`,
            borderBottom: "1px solid var(--of-border)",
          }}
        >
          <Title level={5} style={{ margin: 0, color: "var(--of-on-surface)" }}>
            Users
          </Title>
          <Input
            allowClear
            prefix={
              <SearchOutlined style={{ color: "var(--of-on-surface-muted)" }} />
            }
            placeholder="Search users..."
            value={userSearch}
            onChange={(e) => setUserSearch(e.target.value)}
            style={{ width: 240 }}
          />
        </Flex>
        <Table<AdminUser>
          rowKey="id"
          columns={userColumns}
          dataSource={usersQuery.data ?? []}
          loading={usersQuery.isLoading}
          pagination={false}
        />
      </AppCard>

      <ConfirmModal
        open={Boolean(archiveTarget)}
        title={
          archiveTarget?.isArchived
            ? "Restore organization"
            : "Archive organization"
        }
        description={
          archiveTarget
            ? `Are you sure you want to ${archiveTarget.isArchived ? "restore" : "archive"} "${archiveTarget.name}"?`
            : undefined
        }
        confirmLabel={archiveTarget?.isArchived ? "Restore" : "Archive"}
        destructive={!archiveTarget?.isArchived}
        loading={archiveMutation.isPending}
        onConfirm={() => {
          if (!archiveTarget) return;
          archiveMutation.mutate({
            orgId: archiveTarget.id,
            isArchived: !archiveTarget.isArchived,
          });
        }}
        onCancel={() => setArchiveTarget(null)}
      />
    </Flex>
  );
}
