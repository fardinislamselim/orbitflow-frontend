import type { Metadata } from "next";
import { AuditLogsTable } from "@/features/audit-logs/components/AuditLogsTable";
import { AdminSettingsGuard } from "@/features/organizations/components/AdminSettingsGuard";

export const metadata: Metadata = {
  title: "Audit Logs | OrbitFlow",
  description: "Review organization security and activity audit logs.",
};

export default function SettingsAuditLogsPage() {
  return (
    <AdminSettingsGuard allowOrgMember>
      <AuditLogsTable />
    </AdminSettingsGuard>
  );
}
