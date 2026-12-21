import type { Metadata } from "next";
import { ProjectOverviewView } from "@/features/projects";

export const metadata: Metadata = {
  title: "Project Overview | OrbitFlow",
  description:
    "View project progress, members, and links to board, timeline, and deliverables.",
};

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  return <ProjectOverviewView projectId={projectId} />;
}
