import type { Metadata } from "next";
import { DeliverablesWorkspaceView } from "@/features/deliverables/components/DeliverablesWorkspaceView";

export const metadata: Metadata = {
  title: "Deliverables | OrbitFlow",
  description: "Manage deliverable submissions, version history, and client sign-off.",
};

export default async function DeliverablesPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string | string[] }>;
}) {
  const params = await searchParams;
  const initialSelectedId = typeof params.id === "string" ? params.id : undefined;

  return <DeliverablesWorkspaceView initialSelectedId={initialSelectedId} />;
}
