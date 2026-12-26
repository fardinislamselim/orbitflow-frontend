"use client";

import { useMe } from "@/features/auth/hooks/use-auth";
import { useMyOrganizationsQuery } from "@/features/organizations/hooks/use-organizations";
import { selectActiveOrgId, useAppSelector } from "@/store";

/**
 * Whether the user may create, edit or archive workspaces and change their members.
 * Same roles as the API. False until the role is known, so buttons never flash.
 */
export function useCanManageWorkspaces(): boolean {
  const activeOrgId = useAppSelector(selectActiveOrgId);
  const meQuery = useMe();
  const orgsQuery = useMyOrganizationsQuery();

  if (meQuery.data?.role === "SUPER_ADMIN") return true;
  const orgs = orgsQuery.data ?? [];
  const role = (orgs.find((org) => org.id === activeOrgId) ?? orgs[0])?.role;
  return role === "ORG_ADMIN" || role === "PROJECT_MANAGER";
}
