import type { Metadata } from "next";
import { WorkspacesDirectory } from "@/features/workspaces/components/WorkspacesDirectory";

export const metadata: Metadata = {
  title: "Workspaces | OrbitFlow",
  description: "Organize internal teams and client collaborations separately.",
};

export default function WorkspacesPage() {
  return <WorkspacesDirectory />;
}
