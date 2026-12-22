"use client";

import { ReloadOutlined, SearchOutlined } from "@ant-design/icons";
import {
  Alert,
  Avatar,
  Button,
  Flex,
  Input,
  Select,
  Space,
  Table,
  Tag,
  Typography,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  AppCard,
  EmptyState,
  LoadingSkeleton,
  StatusBadge,
} from "@/components/ui";
import { useMe } from "@/features/auth/hooks/use-auth";
import {
  getStoredOrgId,
  persistActiveOrgId,
} from "@/features/organizations/api/organizations.api";
import { useMyOrganizationsQuery } from "@/features/organizations/hooks/use-organizations";
import { isOrgAdminRole } from "@/features/organizations/utils/roles";
import { parseApiError } from "@/lib/api/client";
import {
  selectActiveOrgId,
  setActiveOrgId,
  useAppDispatch,
  useAppSelector,
} from "@/store";
import { orbitflowSpacing } from "@/theme/tokens";
import { useActivityLogsQuery } from "../hooks/use-activity-logs";
import type {
  ActivityLogItem,
  ActivityVisibility,
} from "../types/activity-logs.types";

const { Text, Title } = Typography;

const ENTITY_TYPE_OPTIONS = [
  { label: "All Entities", value: "ALL" },
  { label: "Auth", value: "AUTH" },
  { label: "Invitation", value: "INVITATION" },
  { label: "Project", value: "PROJECT" },
  { label: "Project Member", value: "PROJECT_MEMBER" },
  { label: "Task", value: "TASK" },
  { label: "Subtask", value: "SUBTASK" },
  { label: "Task Dependency", value: "TASK_DEPENDENCY" },
  { label: "Deliverable", value: "DELIVERABLE" },
];

const VISIBILITY_OPTIONS: Array<{
  label: string;
  value: "ALL" | ActivityVisibility;
}> = [
  { label: "All Visibility", value: "ALL" },
  { label: "Internal", value: "INTERNAL" },
  { label: "Client Visible", value: "CLIENT_VISIBLE" },
];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0]?.[0] ?? ""}${parts[1]?.[0] ?? ""}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

function getActionColor(action: string): string {
  if (
    action.includes("APPROVED") ||
    action.includes("CREATED") ||
    action.includes("ACCEPTED")
  ) {
    return "green";
  }
  if (
    action.includes("DELETED") ||
    action.includes("REVOKED") ||
    action.includes("REMOVED") ||
    action.includes("ARCHIVED")
  ) {
    return "red";
  }
  if (action.includes("CHANGES_REQUESTED")) {
    return "orange";
  }
  if (
    action.includes("MOVED") ||
    action.includes("UPDATED") ||
    action.includes("UPLOADED") ||
    action.includes("SUBMITTED")
  ) {
    return "blue";
  }
  return "default";
}

function formatTimestamp(iso: string): { date: string; time: string } {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) {
    return { date: iso, time: "" };
  }
  return {
    date: parsed.toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    }),
    time: parsed.toLocaleTimeString(undefined, {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    }),
  };
}

export function AuditLogsTable() {
  const dispatch = useAppDispatch();
  const reduxOrgId = useAppSelector(selectActiveOrgId);

  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [entityType, setEntityType] = useState<string>("ALL");
  const [visibility, setVisibility] = useState<"ALL" | ActivityVisibility>(
    "ALL",
  );
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);

  const meQuery = useMe();
  const myOrgsQuery = useMyOrganizationsQuery();
  const orgs = myOrgsQuery.data ?? [];
  const storedOrReduxOrgId = reduxOrgId ?? getStoredOrgId();
  const resolvedOrgId = myOrgsQuery.isSuccess
    ? (orgs.find((o) => o.id === storedOrReduxOrgId)?.id ??
      orgs[0]?.id ??
      null)
    : (storedOrReduxOrgId ?? null);

  const activeOrg =
    orgs.find((o) => o.id === resolvedOrgId) ?? orgs[0] ?? null;
  const effectiveRole =
    meQuery.data?.role === "SUPER_ADMIN"
      ? "SUPER_ADMIN"
      : (activeOrg?.role ?? meQuery.data?.role);
  const isOrgAdmin = isOrgAdminRole(effectiveRole);

  useEffect(() => {
    if (resolvedOrgId && resolvedOrgId !== reduxOrgId) {
      persistActiveOrgId(resolvedOrgId);
      dispatch(setActiveOrgId(resolvedOrgId));
    }
  }, [resolvedOrgId, reduxOrgId, dispatch]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const logsQuery = useActivityLogsQuery(resolvedOrgId, {
    page,
    limit,
    entityType: entityType === "ALL" ? undefined : entityType,
    visibility: visibility === "ALL" ? undefined : visibility,
    searchTerm: debouncedSearch || undefined,
  });

  const logs = logsQuery.data?.data ?? [];
  const meta = logsQuery.data?.meta;

  const columns: ColumnsType<ActivityLogItem> = [
    {
      title: "Timestamp",
      dataIndex: "createdAt",
      key: "createdAt",
      width: 170,
      render: (value: string) => {
        const { date, time } = formatTimestamp(value);
        return (
          <Flex vertical gap={2}>
            <Text style={{ fontSize: 13, fontWeight: 500 }}>{date}</Text>
            <Text
              type="secondary"
              style={{ fontSize: 12, fontVariantNumeric: "tabular-nums" }}
            >
              {time}
            </Text>
          </Flex>
        );
      },
    },
    {
      title: "Actor",
      key: "actor",
      width: 220,
      render: (_value, record) => {
        if (!record.user) {
          return <Text type="secondary">System</Text>;
        }
        return (
          <Space size={10}>
            <Avatar
              size={30}
              src={record.user.avatar ?? undefined}
              style={{
                backgroundColor: "var(--of-primary)",
                color: "var(--of-on-primary)",
                fontSize: 11,
                fontWeight: 600,
              }}
            >
              {getInitials(record.user.name)}
            </Avatar>
            <Flex vertical gap={0} style={{ minWidth: 0 }}>
              <Text strong style={{ fontSize: 13 }} ellipsis>
                {record.user.name}
              </Text>
              <Text type="secondary" style={{ fontSize: 12 }} ellipsis>
                {record.user.email}
              </Text>
            </Flex>
          </Space>
        );
      },
    },
    {
      title: "Action",
      dataIndex: "action",
      key: "action",
      width: 210,
      render: (action: string) => (
        <Tag
          color={getActionColor(action)}
          style={{
            fontFamily: "var(--font-source-code-pro), monospace",
            fontSize: 11,
            fontWeight: 500,
            marginInlineEnd: 0,
          }}
        >
          {action}
        </Tag>
      ),
    },
    {
      title: "Entity / Project",
      key: "entity",
      width: 200,
      render: (_value, record) => (
        <Flex vertical gap={2}>
          <Text style={{ fontSize: 12, fontWeight: 600 }}>
            {record.entityType}
          </Text>
          {record.project ? (
            <Link
              href={`/projects/${record.project.id}`}
              style={{ fontSize: 12, color: "var(--of-primary)" }}
            >
              {record.project.name}
            </Link>
          ) : (
            <Text type="secondary" style={{ fontSize: 12 }}>
              Organization scope
            </Text>
          )}
        </Flex>
      ),
    },
    {
      title: "Description",
      dataIndex: "description",
      key: "description",
      render: (description: string | null) => (
        <Text style={{ fontSize: 13 }}>
          {description || "No description recorded."}
        </Text>
      ),
    },
    {
      title: "Visibility",
      dataIndex: "visibility",
      key: "visibility",
      width: 140,
      render: (itemVisibility: ActivityVisibility) => (
        <StatusBadge
          status={itemVisibility}
          label={
            itemVisibility === "CLIENT_VISIBLE" ? "Client Visible" : "Internal"
          }
        />
      ),
    },
  ];

  if (myOrgsQuery.isLoading || (logsQuery.isLoading && !logsQuery.data)) {
    return (
      <AppCard padding="lg">
        <LoadingSkeleton rows={6} />
      </AppCard>
    );
  }

  if (!resolvedOrgId) {
    return (
      <EmptyState
        title="No active organization selected"
        description="Select or create an organization to view its activity and audit logs."
      />
    );
  }

  return (
    <AppCard padding="lg">
      <Flex vertical gap={orbitflowSpacing.gutterMd}>
        <Flex
          wrap
          justify="space-between"
          align="center"
          gap={orbitflowSpacing.gutterSm}
        >
          <div>
            <Title level={5} style={{ margin: 0 }}>
              Activity & Audit History
            </Title>
            <Text type="secondary" style={{ fontSize: 13 }}>
              {isOrgAdmin
                ? "Showing all organization audit logs across authentication, invitations, projects, tasks, and deliverables."
                : "Showing your own activity logs."}
            </Text>
          </div>
          <Button
            icon={<ReloadOutlined />}
            onClick={() => void logsQuery.refetch()}
            loading={logsQuery.isFetching}
          >
            Refresh
          </Button>
        </Flex>

        <Flex
          wrap
          gap={orbitflowSpacing.gutterSm}
          align="center"
          justify="space-between"
        >
          <Input
            allowClear
            prefix={<SearchOutlined />}
            placeholder="Search action, entity, or description..."
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            style={{ maxWidth: 340, flex: "1 1 240px" }}
          />
          <Space wrap size={orbitflowSpacing.gutterSm}>
            <Select
              aria-label="Filter by entity type"
              value={entityType}
              options={ENTITY_TYPE_OPTIONS}
              onChange={(value) => {
                setEntityType(value);
                setPage(1);
              }}
              style={{ width: 170 }}
            />
            <Select
              aria-label="Filter by visibility"
              value={visibility}
              options={VISIBILITY_OPTIONS}
              onChange={(value) => {
                setVisibility(value);
                setPage(1);
              }}
              style={{ width: 160 }}
            />
          </Space>
        </Flex>

        {logsQuery.isError ? (
          <Alert
            type="error"
            showIcon
            title="Failed to load audit logs"
            description={parseApiError(logsQuery.error).message}
            action={
              <Button size="small" onClick={() => void logsQuery.refetch()}>
                Retry
              </Button>
            }
          />
        ) : (
          <Table<ActivityLogItem>
            rowKey="id"
            columns={columns}
            dataSource={logs}
            loading={logsQuery.isFetching}
            scroll={{ x: 960 }}
            locale={{
              emptyText: (
                <EmptyState
                  title="No audit log entries found"
                  description="Try clearing your search or filters, or perform actions in your workspace to generate audit entries."
                />
              ),
            }}
            pagination={{
              current: meta?.page ?? page,
              pageSize: meta?.limit ?? limit,
              total: meta?.total ?? 0,
              showSizeChanger: true,
              pageSizeOptions: [10, 20, 50, 100],
              showTotal: (total, range) =>
                `${range[0]}-${range[1]} of ${total} events`,
              onChange: (nextPage, nextPageSize) => {
                setPage(nextPage);
                setLimit(nextPageSize);
              },
            }}
          />
        )}
      </Flex>
    </AppCard>
  );
}
