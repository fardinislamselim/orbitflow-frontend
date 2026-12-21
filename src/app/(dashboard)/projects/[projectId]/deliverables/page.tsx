import type { Metadata } from "next";
import { ProjectShell } from "@/components/layout";
import { DeliverablesWorkspaceView } from "@/features/deliverables/components/DeliverablesWorkspaceView";

export const metadata: Metadata = {
  title: "Project Deliverables | OrbitFlow",
  description:
    "Manage project deliverable submissions, version history, and client sign-off.",
};

export default async function ProjectDeliverablesPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;

  return (
    <ProjectShell projectId={projectId}>
      <DeliverablesWorkspaceView projectId={projectId} />
    </ProjectShell>
  );
}
