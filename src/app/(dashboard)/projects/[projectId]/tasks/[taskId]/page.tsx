import type { Metadata } from "next";
import { ProjectShell } from "@/components/layout";
import { TaskDetailPageView } from "@/features/tasks/components/TaskDetailPageView";

export const metadata: Metadata = {
  title: "Task Details | OrbitFlow",
  description: "View and manage task details, sub-tasks, and status.",
};

export default async function TaskDetailPage({
  params,
}: {
  params: Promise<{ projectId: string; taskId: string }>;
}) {
  const { projectId, taskId } = await params;

  return (
    <ProjectShell projectId={projectId}>
      <TaskDetailPageView projectId={projectId} taskId={taskId} />
    </ProjectShell>
  );
}
