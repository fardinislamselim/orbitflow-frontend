"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { StatusBadge } from "@/components/ui";
// Direct imports: the feature's index also exports views that use this shell.
import { ProjectStatusBadge } from "@/features/projects/components/ProjectStatusBadge";
import { useProjectDetailQuery } from "@/features/projects/hooks/use-projects";
import { selectActiveOrgId, useAppSelector } from "@/store";
import { orbitflowSpacing, orbitflowTypography } from "@/theme/tokens";
import { ProjectTabs } from "./project-tabs.client";

export interface ProjectShellProps {
  children: ReactNode;
  projectId: string;
  deliverablesCount?: number;
  actions?: ReactNode;
}

export function ProjectShell({
  children,
  projectId,
  deliverablesCount,
  actions,
}: ProjectShellProps) {
  const basePath = `/projects/${projectId}`;
  const activeOrgId = useAppSelector(selectActiveOrgId);
  const projectQuery = useProjectDetailQuery(activeOrgId, projectId);
  const project = projectQuery.data;
  const projectName =
    project?.name ?? (projectQuery.isError ? "Project" : "Loading…");

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: orbitflowSpacing.gutterLg,
      }}
    >
      <nav
        aria-label="Project Breadcrumb"
        style={{
          display: "flex",
          alignItems: "center",
          gap: orbitflowSpacing.gutterSm,
          fontSize: orbitflowTypography.scale.bodyMdMedium.fontSize,
          fontWeight: orbitflowTypography.scale.bodyMdMedium.fontWeight,
        }}
      >
        <Link
          href="/workspaces"
          style={{ color: "var(--of-on-surface-muted)" }}
        >
          Workspaces
        </Link>
        <span aria-hidden="true" style={{ color: "var(--of-on-surface-muted)" }}>
          /
        </span>
        {project ? (
          <Link
            href={`/workspaces/${project.workspace.id}`}
            style={{ color: "var(--of-on-surface-muted)" }}
          >
            {project.workspace.name}
          </Link>
        ) : (
          <span style={{ color: "var(--of-on-surface-muted)" }}>Workspace</span>
        )}
        <span aria-hidden="true" style={{ color: "var(--of-on-surface-muted)" }}>
          /
        </span>
        <span style={{ color: "var(--of-on-surface)" }}>{projectName}</span>
      </nav>

      <section
        aria-label="Project Header"
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "flex-start",
          justifyContent: "space-between",
          gap: orbitflowSpacing.gutterMd,
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: orbitflowSpacing.gutterXs,
            minWidth: 0,
          }}
        >
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              gap: orbitflowSpacing.gutterSm,
            }}
          >
            <h1
              style={{
                fontSize: orbitflowTypography.scale.headlineLg.fontSize,
                fontWeight: orbitflowTypography.scale.headlineLg.fontWeight,
                lineHeight: orbitflowTypography.scale.headlineLg.lineHeight,
                letterSpacing:
                  orbitflowTypography.scale.headlineLg.letterSpacing,
                color: "var(--of-on-surface)",
              }}
            >
              {projectName}
            </h1>
            {project ? (
              <>
                <StatusBadge status={project.workspace.type} />
                <ProjectStatusBadge status={project.status} />
              </>
            ) : null}
          </div>
          {project?.description ? (
            <p
              style={{
                fontSize: orbitflowTypography.scale.bodyMd.fontSize,
                lineHeight: orbitflowTypography.scale.bodyMd.lineHeight,
                color: "var(--of-on-surface-secondary)",
              }}
            >
              {project.description}
            </p>
          ) : null}
        </div>

        {actions ? (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: orbitflowSpacing.gutterSm,
              flexShrink: 0,
            }}
          >
            {actions}
          </div>
        ) : null}
      </section>

      <ProjectTabs
        basePath={basePath}
        deliverablesCount={deliverablesCount}
      />

      <div>{children}</div>
    </div>
  );
}
