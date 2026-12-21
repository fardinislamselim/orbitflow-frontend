import type { Metadata } from "next";
import { ProjectShell } from "@/components/layout";
import { ProjectTimelineClient } from "@/features/tasks/components/ProjectTimelineClient";

export const metadata: Metadata = {
  title: "Project Timeline | OrbitFlow",
  description: "Gantt timeline view of scheduled project tasks.",
};

export default async function ProjectTimelinePage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;

  return (
    <ProjectShell projectId={projectId}>
      <ProjectTimelineClient projectId={projectId} />
    </ProjectShell>
  );
}
