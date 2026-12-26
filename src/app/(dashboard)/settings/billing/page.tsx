import type { Metadata } from "next";
import { AdminSettingsGuard } from "@/features/organizations/components/AdminSettingsGuard";
import { BillingSettingsView } from "@/features/payments/components/BillingSettingsView";

export const metadata: Metadata = {
  title: "Billing & Plan | OrbitFlow",
  description: "Manage your organization subscription and billing.",
};

export default function SettingsBillingPage() {
  return (
    <AdminSettingsGuard>
      <BillingSettingsView />
    </AdminSettingsGuard>
  );
}
