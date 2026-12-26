"use client";

import {
  CalendarOutlined,
  CheckSquareOutlined,
  FolderOpenOutlined,
  PlusOutlined,
  SearchOutlined,
  TeamOutlined,
} from "@ant-design/icons";
import {
  Alert,
  Button,
  Col,
  Flex,
  Input,
  Pagination,
  Row,
  Select,
  Space,
  Typography,
} from "antd";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  AppButton,
  AppCard,
  EmptyState,
  LoadingSkeleton,
  PageHeader,
  StatusBadge,
} from "@/components/ui";
import { useMe } from "@/features/auth/hooks/use-auth";
import { persistActiveOrgId } from "@/features/organizations/api/organizations.api";
import { useMyOrganizationsQuery } from "@/features/organizations/hooks/use-organizations";
import { isOrgAdminRole } from "@/features/organizations/utils/roles";
import { useStoredOrgId } from "@/features/workspaces/hooks/use-stored-org-id";
import { parseApiError } from "@/lib/api/client";
import {
  selectActiveOrgId,
  setActiveOrgId,
  useAppDispatch,
  useAppSelector,
} from "@/store";
import { orbitflowSpacing, orbitflowTypography } from "@/theme/tokens";
import {
  useProjectsQuery,
  useProjectWorkspacesQuery,
} from "../hooks/use-projects";
import {
  PROJECT_STATUSES,
  type ProjectListItem,
  type ProjectStatus,
} from "../types/projects.types";
import { CreateProjectModal } from "./CreateProjectModal";
import { ProjectStatusBadge } from "./ProjectStatusBadge";

const { Text, Paragraph } = Typography;

const STATUS_FILTER_OPTIONS = [
  { label: "All Statuses", value: "ALL" },
  ...PROJECT_STATUSES.map((status) => ({
    label: status.replace(/_/g, " "),
    value: status,
  })),
];

function formatDateRange(
  startDate: string | null,
  dueDate: string | null,
): string {
  const format = (value: string | null) => {
    if (!value) return null;
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) return null;
    return parsed.toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };
  const start = format(startDate);
  const due = format(dueDate);
  if (start && due) return `${start} – ${due}`;
  if (due) return `Due ${due}`;
  if (start) return `Starts ${start}`;
  return "No timeline set";
}

function ProjectDirectoryCard({ project }: { project: ProjectListItem }) {
  return (
    <AppCard
      padding="lg"
      style={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        gap: orbitflowSpacing.gutterMd,
      }}
    >
      <Flex vertical gap={orbitflowSpacing.gutterSm}>
        <Flex justify="space-between" align="center" gap={8}>
          <Space size={6} wrap>
            <StatusBadge status={project.workspace.type} />
            <Text type="secondary" style={{ fontSize: 12 }}>
              {project.workspace.name}
            </Text>
          </Space>
          <ProjectStatusBadge status={project.status} />
        </Flex>

        <Link
          href={`/projects/${project.id}`}
          style={{
            fontSize: orbitflowTypography.scale.titleMd.fontSize,
            fontWeight: orbitflowTypography.scale.titleMd.fontWeight,
            lineHeight: orbitflowTypography.scale.titleMd.lineHeight,
            color: "var(--of-on-surface)",
          }}
        >
          {project.name}
        </Link>

        <Paragraph
          type="secondary"
          ellipsis={{ rows: 2 }}
          style={{ margin: 0, fontSize: 13, minHeight: 40 }}
        >
          {project.description || "No project description provided."}
        </Paragraph>
      </Flex>

      <Flex vertical gap={orbitflowSpacing.gutterSm}>
        <Flex
          justify="space-between"
          align="center"
          wrap
          gap={8}
          style={{
            paddingTop: orbitflowSpacing.gutterSm,
            borderTop: "1px solid var(--of-border)",
          }}
        >
          <Space size={12}>
            <Text type="secondary" style={{ fontSize: 12 }}>
              <TeamOutlined style={{ marginRight: 4 }} />
              {project._count.members}
            </Text>
            <Text type="secondary" style={{ fontSize: 12 }}>
              <CheckSquareOutlined style={{ marginRight: 4 }} />
              {project._count.tasks} tasks
            </Text>
          </Space>

          <Text type="secondary" style={{ fontSize: 12 }}>
            <CalendarOutlined style={{ marginRight: 4 }} />
            {formatDateRange(project.startDate, project.dueDate)}
          </Text>
        </Flex>

        <Flex gap={8} wrap>
          <Link href={`/projects/${project.id}`}>
            <Button size="small" type="primary" ghost>
              Overview
            </Button>
          </Link>
          <Link href={`/projects/${project.id}/board`}>
            <Button size="small">Board</Button>
          </Link>
          <Link href={`/projects/${project.id}/timeline`}>
            <Button size="small">Timeline</Button>
          </Link>
          <Link href={`/projects/${project.id}/deliverables`}>
            <Button size="small">Deliverables</Button>
          </Link>
        </Flex>
      </Flex>
    </AppCard>
  );
}

export function ProjectsDirectoryView() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const reduxOrgId = useAppSelector(selectActiveOrgId);

  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [workspaceFilter, setWorkspaceFilter] = useState<string>("ALL");
  const [statusFilter, setStatusFilter] = useState<"ALL" | ProjectStatus>(
    "ALL",
  );
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(9);
  const [createOpen, setCreateOpen] = useState(false);

  const meQuery = useMe();
  const myOrgsQuery = useMyOrganizationsQuery();
  const orgs = myOrgsQuery.data ?? [];
  const storedOrgId = useStoredOrgId();
  const storedOrReduxOrgId = reduxOrgId ?? storedOrgId;
  const resolvedOrgId = myOrgsQuery.isSuccess
    ? (orgs.find((o) => o.id === storedOrReduxOrgId)?.id ??
      orgs[0]?.id ??
      null)
    : (storedOrReduxOrgId ?? null);

  const activeOrgSummary =
    orgs.find((o) => o.id === resolvedOrgId) ?? orgs[0] ?? null;
  const effectiveRole =
    meQuery.data?.role === "SUPER_ADMIN"
      ? "SUPER_ADMIN"
      : (activeOrgSummary?.role ?? meQuery.data?.role);
  const canCreateProject =
    isOrgAdminRole(effectiveRole) || effectiveRole === "PROJECT_MANAGER";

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

  const workspacesQuery = useProjectWorkspacesQuery(resolvedOrgId);
  const workspaces = workspacesQuery.data ?? [];

  const projectsQuery = useProjectsQuery(resolvedOrgId, {
    page,
    limit,
    searchTerm: debouncedSearch || undefined,
    workspaceId: workspaceFilter === "ALL" ? undefined : workspaceFilter,
    status: statusFilter === "ALL" ? undefined : statusFilter,
  });

  const projects = projectsQuery.data?.data ?? [];
  const meta = projectsQuery.data?.meta;

  const isInitialLoading =
    myOrgsQuery.isLoading || (projectsQuery.isLoading && !projectsQuery.data);

  return (
    <Flex vertical gap={orbitflowSpacing.gutterLg}>
      <PageHeader
        title="Projects"
        subtitle="Browse workspace projects, filter by client or internal workspace, and launch boards or deliverables."
        actions={
          canCreateProject ? (
            <AppButton
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => setCreateOpen(true)}
              disabled={!resolvedOrgId || workspaces.length === 0}
            >
              New Project
            </AppButton>
          ) : undefined
        }
      />

      {!resolvedOrgId && !myOrgsQuery.isLoading ? (
        <EmptyState
          title="No active organization selected"
          description="Create or join an organization to manage workspaces and projects."
        />
      ) : (
        <>
          <AppCard padding="md">
            <Flex
              wrap
              gap={orbitflowSpacing.gutterSm}
              align="center"
              justify="space-between"
            >
              <Input
                allowClear
                prefix={<SearchOutlined />}
                placeholder="Search projects by name or description..."
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                style={{ maxWidth: 360, flex: "1 1 240px" }}
              />

              <Space wrap size={orbitflowSpacing.gutterSm}>
                <Select
                  aria-label="Filter by workspace"
                  value={workspaceFilter}
                  loading={workspacesQuery.isLoading}
                  onChange={(value) => {
                    setWorkspaceFilter(value);
                    setPage(1);
                  }}
                  style={{ width: 220 }}
                  options={[
                    { label: "All Workspaces", value: "ALL" },
                    ...workspaces.map((ws) => ({
                      label: `${ws.name} (${ws.type})`,
                      value: ws.id,
                    })),
                  ]}
                />

                <Select
                  aria-label="Filter by status"
                  value={statusFilter}
                  onChange={(value) => {
                    setStatusFilter(value);
                    setPage(1);
                  }}
                  style={{ width: 170 }}
                  options={STATUS_FILTER_OPTIONS}
                />
              </Space>
            </Flex>
          </AppCard>

          {projectsQuery.isError ? (
            <Alert
              type="error"
              showIcon
              title="Failed to load projects"
              description={parseApiError(projectsQuery.error).message}
              action={
                <Button
                  size="small"
                  onClick={() => void projectsQuery.refetch()}
                >
                  Retry
                </Button>
              }
            />
          ) : isInitialLoading ? (
            <Row gutter={[16, 16]}>
              {[1, 2, 3].map((item) => (
                <Col key={item} xs={24} md={12} xl={8}>
                  <AppCard padding="lg">
                    <LoadingSkeleton rows={4} />
                  </AppCard>
                </Col>
              ))}
            </Row>
          ) : projects.length === 0 ? (
            <EmptyState
              icon={<FolderOpenOutlined />}
              title="No projects found"
              description={
                debouncedSearch ||
                workspaceFilter !== "ALL" ||
                statusFilter !== "ALL"
                  ? "No projects match your current search or filters."
                  : !canCreateProject
                    ? "No projects assigned to you yet."
                    : workspaces.length === 0
                      ? "Create a workspace first before creating a project."
                      : "Get started by creating your first project in a workspace."
              }
              action={
                canCreateProject && workspaces.length > 0 ? (
                  <AppButton
                    type="primary"
                    icon={<PlusOutlined />}
                    onClick={() => setCreateOpen(true)}
                  >
                    Create Project
                  </AppButton>
                ) : undefined
              }
            />
          ) : (
            <>
              <Row gutter={[16, 16]}>
                {projects.map((project) => (
                  <Col key={project.id} xs={24} md={12} xl={8}>
                    <ProjectDirectoryCard project={project} />
                  </Col>
                ))}
              </Row>

              <Flex justify="end">
                <Pagination
                  current={meta?.page ?? page}
                  pageSize={meta?.limit ?? limit}
                  total={meta?.total ?? projects.length}
                  showSizeChanger
                  pageSizeOptions={[9, 18, 36]}
                  showTotal={(total, range) =>
                    `${range[0]}-${range[1]} of ${total} projects`
                  }
                  onChange={(nextPage, nextSize) => {
                    setPage(nextPage);
                    setLimit(nextSize);
                  }}
                />
              </Flex>
            </>
          )}
        </>
      )}

      {canCreateProject && (
        <CreateProjectModal
          open={createOpen}
          onClose={() => setCreateOpen(false)}
          workspaces={workspaces}
          defaultWorkspaceId={
            workspaceFilter !== "ALL" ? workspaceFilter : undefined
          }
          onCreated={(projectId) => router.push(`/projects/${projectId}`)}
        />
      )}
    </Flex>
  );
}
