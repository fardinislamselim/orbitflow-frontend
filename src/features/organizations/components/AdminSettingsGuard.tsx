"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useMemo } from "react";
import { AppButton, EmptyState, LoadingSkeleton } from "@/components/ui";
import { useMe } from "@/features/auth/hooks/use-auth";
import { selectActiveOrgId, useAppSelector } from "@/store";
import { getStoredOrgId } from "../api/organizations.api";
import { useMyOrganizationsQuery } from "../hooks/use-organizations";
import {
  isAuditLogsVisibleRole,
  isOrgAdminRole,
} from "../utils/roles";

export function AdminSettingsGuard({
  children,
  allowOrgMember = false,
}: {
  children: ReactNode;
  allowOrgMember?: boolean;
}) {
  const reduxOrgId = useAppSelector(selectActiveOrgId);
  const meQuery = useMe();
  const orgsQuery = useMyOrganizationsQuery();

  const orgs = orgsQuery.data ?? [];
  const storedOrReduxOrgId = reduxOrgId ?? getStoredOrgId();
  const activeOrg = useMemo(
    () => orgs.find((o) => o.id === storedOrReduxOrgId) ?? orgs[0] ?? null,
    [orgs, storedOrReduxOrgId],
  );

  if (meQuery.isLoading || orgsQuery.isLoading) {
    return <LoadingSkeleton variant="card" />;
  }

  const effectiveRole =
    meQuery.data?.role === "SUPER_ADMIN"
      ? "SUPER_ADMIN"
      : (activeOrg?.role ?? meQuery.data?.role);

  const hasAccess = allowOrgMember
    ? isAuditLogsVisibleRole(effectiveRole)
    : isOrgAdminRole(effectiveRole);

  if (!hasAccess) {
    return (
      <EmptyState
        title="Access restricted"
        description="Only organization administrators can access this settings section."
        action={
          <Link href="/settings/profile">
            <AppButton variant="primary">Go to Profile &amp; Security</AppButton>
          </Link>
        }
      />
    );
  }

  return <>{children}</>;
}
