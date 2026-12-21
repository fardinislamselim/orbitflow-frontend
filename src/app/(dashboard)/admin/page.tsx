import type { Metadata } from "next";
import { AdminConsoleView } from "@/features/payments/components/AdminConsoleView";

export const metadata: Metadata = {
  title: "Platform Console | OrbitFlow",
  description: "Super Admin platform management console.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminPage() {
  return <AdminConsoleView />;
}
