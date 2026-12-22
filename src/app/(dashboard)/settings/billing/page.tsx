import type { Metadata } from "next";
import { EmptyState } from "@/components/ui";
import { AdminSettingsGuard } from "@/features/organizations/components/AdminSettingsGuard";

export const metadata: Metadata = {
  title: "Billing & Plan | OrbitFlow",
  description: "Manage your organization subscription and billing.",
};

export default function SettingsBillingPage() {
  return (
    <AdminSettingsGuard>
      <EmptyState
        title="Billing & Subscription"
        description="Manage your organization plan, seats, and payment history from the billing portal."
      />
    </AdminSettingsGuard>
  );
}
