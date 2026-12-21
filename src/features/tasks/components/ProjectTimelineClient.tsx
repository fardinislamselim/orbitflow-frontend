"use client";

import dynamic from "next/dynamic";
import { LoadingSkeleton } from "@/components/ui";
import { useProjectSocketRoom } from "../hooks";

const LazyTimelineView = dynamic(
  () => import("./TaskTimelineView").then((mod) => mod.TaskTimelineView),
  {
    ssr: false,
    loading: () => <LoadingSkeleton variant="table" rows={6} />,
  },
);

export function ProjectTimelineClient({ projectId }: { projectId: string }) {
  useProjectSocketRoom(projectId);
  return <LazyTimelineView projectId={projectId} />;
}
