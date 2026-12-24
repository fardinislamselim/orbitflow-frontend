"use client";

import { Alert, Flex, Typography } from "antd";
import Link from "next/link";
import { AppButton, AppCard, LoadingSkeleton } from "@/components/ui";
import { ProjectStatusBadge } from "@/features/projects/components/ProjectStatusBadge";
import { useProjectsQuery } from "@/features/projects/hooks/use-projects";
import { parseApiError } from "@/lib/api/client";
import { selectActiveOrgId, useAppSelector } from "@/store";
import { orbitflowSpacing, orbitflowTypography } from "@/theme/tokens";

const { Text, Title } = Typography;

const VISIBLE_PROJECTS = 10;

/** Projects of one workspace that the user can open. */
export function WorkspaceProjectsCard({
  workspaceId,
}: {
  workspaceId: string;
}) {
  const activeOrgId = useAppSelector(selectActiveOrgId);
  const projectsQuery = useProjectsQuery(activeOrgId, {
    workspaceId,
    limit: VISIBLE_PROJECTS,
  });
  const projects = projectsQuery.data?.data ?? [];
  const total = projectsQuery.data?.meta.total;

  return (
    <AppCard padding="lg">
      <Flex vertical gap={orbitflowSpacing.gutterMd}>
        <Flex justify="space-between" align="center">
          <Title level={4} style={{ margin: 0, color: "var(--of-on-surface)" }}>
            {total === undefined ? "Projects" : `Projects (${total})`}
          </Title>
          <Link
            href="/projects"
            style={{
              fontSize: orbitflowTypography.scale.bodyMdMedium.fontSize,
              fontWeight: orbitflowTypography.scale.bodyMdMedium.fontWeight,
              color: "var(--of-primary)",
            }}
          >
            View all →
          </Link>
        </Flex>

        {projectsQuery.isPending ? (
          <LoadingSkeleton rows={3} />
        ) : projectsQuery.isError ? (
          <Alert
            type="error"
            showIcon
            title="Failed to load projects"
            description={parseApiError(projectsQuery.error).message}
            action={
              <AppButton
                size="small"
                variant="secondary"
                onClick={() => void projectsQuery.refetch()}
              >
                Retry
              </AppButton>
            }
          />
        ) : projects.length === 0 ? (
          <Text style={{ color: "var(--of-on-surface-muted)" }}>
            No projects in this workspace yet.
          </Text>
        ) : (
          <div>
            {projects.map((project) => (
              <Flex
                key={project.id}
                justify="space-between"
                align="center"
                gap={orbitflowSpacing.gutterSm}
                style={{
                  paddingBlock: orbitflowSpacing.gutterSm,
                  borderBottom: "1px solid var(--of-border-subtle)",
                }}
              >
                <Link
                  href={`/projects/${project.id}`}
                  style={{ fontWeight: 500, color: "var(--of-on-surface)" }}
                >
                  {project.name}
                </Link>
                <ProjectStatusBadge status={project.status} />
              </Flex>
            ))}
            {total !== undefined && total > projects.length ? (
              <Text
                style={{ fontSize: 12, color: "var(--of-on-surface-muted)" }}
              >
                Showing {projects.length} of {total}.
              </Text>
            ) : null}
          </div>
        )}
      </Flex>
    </AppCard>
  );
}
