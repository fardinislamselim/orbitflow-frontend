import type { Metadata } from "next";
import { ProjectsDirectoryView } from "@/features/projects";

export const metadata: Metadata = {
  title: "Projects | OrbitFlow",
  description: "Browse and create workspace projects in your organization.",
};

export default function ProjectsPage() {
  return <ProjectsDirectoryView />;
}
