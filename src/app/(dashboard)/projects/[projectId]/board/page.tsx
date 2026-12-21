import type { Metadata } from "next";
import { ProjectShell } from "@/components/layout";
import { ProjectBoardClient } from "@/features/tasks/components/ProjectBoardClient";

export const metadata: Metadata = {
  title: "Project Board | OrbitFlow",
  description: "Kanban board for managing project tasks and statuses.",
};

export default async function ProjectBoardPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;

  return (
    <ProjectShell projectId={projectId}>
      <ProjectBoardClient projectId={projectId} />
    </ProjectShell>
  );
}
