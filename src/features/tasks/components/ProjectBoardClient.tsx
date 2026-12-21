"use client";

import dynamic from "next/dynamic";
import { LoadingSkeleton } from "@/components/ui";
import { useProjectSocketRoom } from "../hooks";

const LazyKanbanBoard = dynamic(
  () => import("./TaskKanbanBoard").then((mod) => mod.TaskKanbanBoard),
  {
    ssr: false,
    loading: () => <LoadingSkeleton variant="table" rows={6} />,
  },
);

export function ProjectBoardClient({ projectId }: { projectId: string }) {
  useProjectSocketRoom(projectId);
  return <LazyKanbanBoard projectId={projectId} />;
}
