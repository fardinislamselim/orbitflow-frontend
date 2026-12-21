import type { Metadata } from "next";
import { WorkspaceDetailView } from "@/features/workspaces/components/WorkspaceDetailView";

export const metadata: Metadata = {
  title: "Workspace Details | OrbitFlow",
  description: "View workspace members, retainer hours, and projects.",
};

export default async function WorkspaceDetailPage({
  params,
}: {
  params: Promise<{ workspaceId: string }>;
}) {
  const { workspaceId } = await params;
  return <WorkspaceDetailView workspaceId={workspaceId} />;
}
