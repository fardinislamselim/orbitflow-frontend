"use client";

import {
  AppstoreOutlined,
  ArrowLeftOutlined,
  CalendarOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  FileDoneOutlined,
  ProjectOutlined,
  TeamOutlined,
} from "@ant-design/icons";
import {
  Alert,
  Button,
  Col,
  Descriptions,
  Flex,
  Progress,
  Row,
  Space,
  Tag,
  Typography,
} from "antd";
import Link from "next/link";
import { useEffect } from "react";
import { ProjectShell } from "@/components/layout";
import {
  AppButton,
  AppCard,
  AvatarStack,
  EmptyState,
  KpiCard,
  LoadingSkeleton,
  StatusBadge,
} from "@/components/ui";
import { ProjectWeeklyReportsSection } from "@/features/ai/components/ProjectWeeklyReportsSection";
import { useActivityLogsQuery } from "@/features/audit-logs/hooks/use-activity-logs";
import {
  getStoredOrgId,
  persistActiveOrgId,
} from "@/features/organizations/api/organizations.api";
import { useMyOrganizationsQuery } from "@/features/organizations/hooks/use-organizations";
import { parseApiError } from "@/lib/api/client";
import {
  selectActiveOrgId,
  setActiveOrgId,
  useAppDispatch,
  useAppSelector,
} from "@/store";
import { orbitflowSpacing, orbitflowTypography } from "@/theme/tokens";
import { useProjectDetailQuery } from "../hooks/use-projects";
import { ProjectStatusBadge } from "./ProjectStatusBadge";

const { Text, Title } = Typography;

interface ProjectOverviewViewProps {
  projectId: string;
}

function formatDate(value: string | null): string {
  if (!value) return "Not set";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "Not set";
  return parsed.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function formatRelativeTime(iso: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  return parsed.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function ProjectOverviewView({ projectId }: ProjectOverviewViewProps) {
  const dispatch = useAppDispatch();
  const reduxOrgId = useAppSelector(selectActiveOrgId);

  const myOrgsQuery = useMyOrganizationsQuery();
  const orgs = myOrgsQuery.data ?? [];
  const resolvedOrgId = reduxOrgId ?? getStoredOrgId() ?? orgs[0]?.id ?? null;

  useEffect(() => {
    if (resolvedOrgId && resolvedOrgId !== reduxOrgId) {
      persistActiveOrgId(resolvedOrgId);
      dispatch(setActiveOrgId(resolvedOrgId));
    }
  }, [resolvedOrgId, reduxOrgId, dispatch]);

  const projectQuery = useProjectDetailQuery(resolvedOrgId, projectId);
  const activityQuery = useActivityLogsQuery(resolvedOrgId, {
    projectId,
    limit: 8,
    page: 1,
  });

  if (myOrgsQuery.isLoading || (projectQuery.isLoading && !projectQuery.data)) {
    return (
      <AppCard padding="lg">
        <LoadingSkeleton rows={8} />
      </AppCard>
    );
  }

  if (projectQuery.isError) {
    return (
      <Alert
        type="error"
        showIcon
        title="Unable to load project"
        description={parseApiError(projectQuery.error).message}
        action={
          <Space>
            <Link href="/projects">
              <Button size="small">Back to Projects</Button>
            </Link>
            <Button size="small" onClick={() => void projectQuery.refetch()}>
              Retry
            </Button>
          </Space>
        }
      />
    );
  }

  const project = projectQuery.data;

  if (!project) {
    return (
      <EmptyState
        title="Project not found"
        description="This project may have been archived or you do not have access to view it."
        action={
          <Link href="/projects">
            <AppButton type="primary">Back to Projects</AppButton>
          </Link>
        }
      />
    );
  }

  const quickSections = [
    {
      title: "Kanban Board",
      description:
        "Organize tasks across workflow columns, update statuses, and manage subtasks.",
      href: `/projects/${project.id}/board`,
      cta: "Open Board",
      icon: <AppstoreOutlined style={{ fontSize: 18 }} />,
    },
    {
      title: "Timeline & Gantt",
      description:
        "Track task start and due dates, dependencies, and upcoming schedule risks.",
      href: `/projects/${project.id}/timeline`,
      cta: "Open Timeline",
      icon: <CalendarOutlined style={{ fontSize: 18 }} />,
    },
    {
      title: "Deliverables",
      description:
        "Submit deliverable versions, review client feedback, and lock approved files.",
      href: `/projects/${project.id}/deliverables`,
      cta: "Open Deliverables",
      icon: <FileDoneOutlined style={{ fontSize: 18 }} />,
    },
  ] as const;

  return (
    <ProjectShell
      projectId={project.id}
      actions={
        <Space wrap size={8}>
          <Link href="/projects">
            <Button icon={<ArrowLeftOutlined />}>All Projects</Button>
          </Link>
          <Link href={`/projects/${project.id}/board`}>
            <AppButton type="primary" icon={<AppstoreOutlined />}>
              Board
            </AppButton>
          </Link>
          <Link href={`/projects/${project.id}/timeline`}>
            <Button icon={<CalendarOutlined />}>Timeline</Button>
          </Link>
          <Link href={`/projects/${project.id}/deliverables`}>
            <Button icon={<FileDoneOutlined />}>Deliverables</Button>
          </Link>
        </Space>
      }
    >
      <Flex vertical gap={orbitflowSpacing.gutterLg}>
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12} lg={6}>
            <KpiCard
              label="Total Tasks"
              value={project.summary.totalTasks}
              icon={<ProjectOutlined />}
            />
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <KpiCard
              label="Completion"
              value={`${project.summary.progressPercent}%`}
              trend={`${project.summary.tasksByStatus.DONE ?? 0} done`}
              trendTone="positive"
              icon={<CheckCircleOutlined />}
            />
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <KpiCard
              label="Overdue Tasks"
              value={project.summary.overdueTasks}
              trendTone={project.summary.overdueTasks > 0 ? "error" : "neutral"}
              icon={<ClockCircleOutlined />}
            />
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <KpiCard
              label="Project Members"
              value={project.members.length}
              icon={<TeamOutlined />}
            />
          </Col>
        </Row>

        <Row gutter={[16, 16]}>
          {quickSections.map((section) => (
            <Col key={section.href} xs={24} md={8}>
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
                <Flex vertical gap={8}>
                  <Space size={8}>
                    <span style={{ color: "var(--of-primary)" }}>
                      {section.icon}
                    </span>
                    <Title level={5} style={{ margin: 0 }}>
                      {section.title}
                    </Title>
                  </Space>
                  <Text type="secondary" style={{ fontSize: 13 }}>
                    {section.description}
                  </Text>
                </Flex>
                <div>
                  <Link href={section.href}>
                    <Button type="primary" ghost block>
                      {section.cta}
                    </Button>
                  </Link>
                </div>
              </AppCard>
            </Col>
          ))}
        </Row>

        <Row gutter={[16, 16]}>
          <Col xs={24} lg={14}>
            <AppCard padding="lg" style={{ height: "100%" }}>
              <Flex vertical gap={orbitflowSpacing.gutterMd}>
                <Flex justify="space-between" align="center">
                  <Title level={5} style={{ margin: 0 }}>
                    Workflow Progress
                  </Title>
                  <Text type="secondary" style={{ fontSize: 12 }}>
                    {project.summary.totalColumns} board columns
                  </Text>
                </Flex>

                <Progress
                  percent={project.summary.progressPercent}
                  status={
                    project.summary.progressPercent === 100
                      ? "success"
                      : "active"
                  }
                />

                <Flex vertical gap={10}>
                  {project.columns.map((column) => {
                    const count =
                      project.summary.tasksByStatus[column.status] ??
                      column.taskCount ??
                      0;
                    const pct =
                      project.summary.totalTasks > 0
                        ? Math.round((count / project.summary.totalTasks) * 100)
                        : 0;
                    return (
                      <Flex key={column.id} vertical gap={4}>
                        <Flex justify="space-between" align="center">
                          <Text style={{ fontSize: 13, fontWeight: 500 }}>
                            {column.name}
                          </Text>
                          <Text
                            type="secondary"
                            style={{
                              fontSize: 12,
                              fontVariantNumeric: "tabular-nums",
                            }}
                          >
                            {count} tasks ({pct}%)
                          </Text>
                        </Flex>
                        <Progress
                          percent={pct}
                          showInfo={false}
                          size="small"
                          strokeColor={column.color ?? undefined}
                        />
                      </Flex>
                    );
                  })}
                </Flex>
              </Flex>
            </AppCard>
          </Col>

          <Col xs={24} lg={10}>
            <AppCard padding="lg" style={{ height: "100%" }}>
              <Flex vertical gap={orbitflowSpacing.gutterMd}>
                <Title level={5} style={{ margin: 0 }}>
                  Project Details & Team
                </Title>

                <Descriptions column={1} size="small">
                  <Descriptions.Item label="Status">
                    <ProjectStatusBadge status={project.status} />
                  </Descriptions.Item>
                  <Descriptions.Item label="Workspace">
                    <Space size={6}>
                      <StatusBadge status={project.workspace.type} />
                      <Text>{project.workspace.name}</Text>
                    </Space>
                  </Descriptions.Item>
                  <Descriptions.Item label="Start Date">
                    {formatDate(project.startDate)}
                  </Descriptions.Item>
                  <Descriptions.Item label="Due Date">
                    {formatDate(project.dueDate)}
                  </Descriptions.Item>
                  <Descriptions.Item label="Created By">
                    {project.creator.name}
                  </Descriptions.Item>
                </Descriptions>

                <Flex vertical gap={8}>
                  <Flex justify="space-between" align="center">
                    <Text
                      strong
                      style={{
                        fontSize:
                          orbitflowTypography.scale.bodyMdMedium.fontSize,
                      }}
                    >
                      Assigned Members ({project.members.length})
                    </Text>
                    <AvatarStack
                      members={project.members.map((m) => ({
                        id: m.user.id,
                        name: m.user.name,
                        avatarUrl: m.user.avatar ?? undefined,
                      }))}
                    />
                  </Flex>

                  <Flex vertical gap={6}>
                    {project.members.slice(0, 5).map((member) => (
                      <Flex
                        key={member.id}
                        justify="space-between"
                        align="center"
                        style={{ fontSize: 13 }}
                      >
                        <Text ellipsis>{member.user.name}</Text>
                        <Tag style={{ marginInlineEnd: 0, fontSize: 11 }}>
                          {member.role}
                        </Tag>
                      </Flex>
                    ))}
                  </Flex>
                </Flex>
              </Flex>
            </AppCard>
          </Col>
        </Row>

        <ProjectWeeklyReportsSection
          projectId={project.id}
          organizationId={resolvedOrgId}
        />

        <AppCard padding="lg">
          <Flex vertical gap={orbitflowSpacing.gutterMd}>
            <Flex justify="space-between" align="center" wrap gap={8}>
              <div>
                <Title level={5} style={{ margin: 0 }}>
                  Recent Project Activity
                </Title>
                <Text type="secondary" style={{ fontSize: 12 }}>
                  Latest logged mutations scoped to this project.
                </Text>
              </div>
              <Link href="/settings/audit-logs">
                <Button size="small">View Full Audit Log</Button>
              </Link>
            </Flex>

            {activityQuery.isLoading ? (
              <LoadingSkeleton rows={3} />
            ) : activityQuery.isError ? (
              <Alert
                type="warning"
                showIcon
                title="Could not load project activity"
                description={parseApiError(activityQuery.error).message}
              />
            ) : (activityQuery.data?.data.length ?? 0) === 0 ? (
              <Text type="secondary" style={{ fontSize: 13 }}>
                No activity recorded for this project yet.
              </Text>
            ) : (
              <Flex vertical gap={10}>
                {activityQuery.data?.data.map((log) => (
                  <Flex
                    key={log.id}
                    justify="space-between"
                    align="center"
                    wrap
                    gap={8}
                    style={{
                      paddingBottom: 10,
                      borderBottom: "1px solid var(--of-border)",
                    }}
                  >
                    <Space size={8} wrap>
                      <Tag
                        style={{
                          marginInlineEnd: 0,
                          fontFamily: "var(--font-source-code-pro), monospace",
                          fontSize: 11,
                        }}
                      >
                        {log.action}
                      </Tag>
                      <Text style={{ fontSize: 13 }}>
                        {log.description || log.entityType}
                      </Text>
                      {log.user ? (
                        <Text type="secondary" style={{ fontSize: 12 }}>
                          by {log.user.name}
                        </Text>
                      ) : null}
                    </Space>
                    <Text type="secondary" style={{ fontSize: 12 }}>
                      {formatRelativeTime(log.createdAt)}
                    </Text>
                  </Flex>
                ))}
              </Flex>
            )}
          </Flex>
        </AppCard>
      </Flex>
    </ProjectShell>
  );
}
