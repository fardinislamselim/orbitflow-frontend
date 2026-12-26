import type { Metadata } from "next";
import { ProjectShell } from "@/components/layout";
import { ProjectMembersView } from "@/features/projects/components/ProjectMembersView";

export const metadata: Metadata = {
  title: "Project Members | OrbitFlow",
  description: "Manage project members and roles.",
};

export default async function ProjectMembersPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;

  return (
    <ProjectShell projectId={projectId}>
      <ProjectMembersView projectId={projectId} />
    </ProjectShell>
  );
}
