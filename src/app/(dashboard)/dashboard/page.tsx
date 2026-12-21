import type { Metadata } from "next";
import { CommandDashboard } from "@/features/workspaces/components/CommandDashboard";

export const metadata: Metadata = {
  title: "Dashboard | OrbitFlow",
  description: "Overview of active workspaces, projects, and client retainers.",
};

export default function DashboardPage() {
  return <CommandDashboard />;
}
