import type { Metadata } from "next";
import { AuditLogsTable } from "@/features/audit-logs/components/AuditLogsTable";

export const metadata: Metadata = {
  title: "Audit Logs | OrbitFlow",
  description: "Review organization security and activity audit logs.",
};

export default function SettingsAuditLogsPage() {
  return <AuditLogsTable />;
}
