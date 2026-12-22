"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMemo } from "react";
import { isClientRole } from "@/constants/routes";
import { useMe } from "@/features/auth/hooks/use-auth";
import { getStoredOrgId } from "@/features/organizations/api/organizations.api";
import { useMyOrganizationsQuery } from "@/features/organizations/hooks/use-organizations";
import {
  isAuditLogsVisibleRole,
  isOrgAdminRole,
} from "@/features/organizations/utils/roles";
import { selectActiveOrgId, useAppSelector } from "@/store";
import { orbitflowSpacing, orbitflowTypography } from "@/theme/tokens";

const SETTINGS_TABS = [
  { label: "General", href: "/settings", exact: true, internalOnly: true, adminOnly: false, auditTab: false },
  { label: "Members", href: "/settings/members", exact: false, internalOnly: true, adminOnly: false, auditTab: false },
  { label: "Billing", href: "/settings/billing", exact: false, internalOnly: true, adminOnly: true, auditTab: false },
  { label: "Audit Logs", href: "/settings/audit-logs", exact: false, internalOnly: true, adminOnly: false, auditTab: true },
  { label: "Profile & Security", href: "/settings/profile", exact: false, internalOnly: false, adminOnly: false, auditTab: false },
] as const;

export function SettingsTabs() {
  const pathname = usePathname();
  const reduxOrgId = useAppSelector(selectActiveOrgId);
  const meQuery = useMe();
  const orgsQuery = useMyOrganizationsQuery();

  const orgs = orgsQuery.data ?? [];
  const storedOrReduxOrgId = reduxOrgId ?? getStoredOrgId();
  const activeOrg = useMemo(
    () =>
      orgs.find((o) => o.id === storedOrReduxOrgId) ?? orgs[0] ?? null,
    [orgs, storedOrReduxOrgId],
  );

  const effectiveRole =
    meQuery.data?.role === "SUPER_ADMIN"
      ? "SUPER_ADMIN"
      : (activeOrg?.role ?? meQuery.data?.role);
  const isOrgAdmin = isOrgAdminRole(effectiveRole);
  const canViewAuditLogs = isAuditLogsVisibleRole(effectiveRole);
  const isClient = isClientRole(effectiveRole);

  const visibleTabs = SETTINGS_TABS.filter((tab) => {
    if (tab.auditTab && !canViewAuditLogs) return false;
    if (tab.adminOnly && !isOrgAdmin) return false;
    if (tab.internalOnly && isClient) return false;
    return true;
  });

  return (
    <nav
      aria-label="Settings Sections"
      style={{
        borderBottom: "1px solid var(--of-border)",
        display: "flex",
        alignItems: "center",
        gap: orbitflowSpacing.gutterLg,
        overflowX: "auto",
      }}
    >
      {visibleTabs.map((tab) => {
        const isActive = tab.exact
          ? pathname === tab.href
          : pathname.startsWith(tab.href);

        return (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={isActive ? "page" : undefined}
            style={{
              display: "inline-flex",
              alignItems: "center",
              paddingBottom: orbitflowSpacing.gutterSm,
              borderBottom: isActive
                ? "2px solid var(--of-primary)"
                : "2px solid transparent",
              color: isActive
                ? "var(--of-primary)"
                : "var(--of-on-surface-secondary)",
              fontSize: orbitflowTypography.scale.bodyMdMedium.fontSize,
              fontWeight: orbitflowTypography.scale.bodyMdMedium.fontWeight,
              whiteSpace: "nowrap",
            }}
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
