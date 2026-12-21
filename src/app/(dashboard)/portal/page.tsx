import type { Metadata } from "next";
import { ClientPortalView } from "@/features/deliverables/components/ClientPortalView";

export const metadata: Metadata = {
  title: "Client Portal | OrbitFlow",
  description: "Review pending deliverables and approve completed work.",
};

export default function ClientPortalPage() {
  return <ClientPortalView />;
}
