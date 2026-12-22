export const ROLE_RANK: Record<string, number> = {
  SUPER_ADMIN: 100,
  ORG_OWNER: 90,
  ORG_ADMIN: 80,
  ORG_MEMBER: 60,
  PROJECT_MANAGER: 50,
  TEAM_MEMBER: 40,
  CLIENT_APPROVER: 20,
  CLIENT_VIEWER: 10,
  CLIENT: 10,
};

export function getRoleRank(role?: string | null): number {
  return role ? (ROLE_RANK[role] ?? 0) : 0;
}

export function isOrgAdminRole(role?: string | null): boolean {
  return role === "ORG_ADMIN" || role === "ORG_OWNER" || role === "SUPER_ADMIN";
}

export function canManageMemberRole(
  actorRole?: string | null,
  targetRole?: string | null,
): boolean {
  if (!isOrgAdminRole(actorRole)) return false;
  return getRoleRank(actorRole) > getRoleRank(targetRole);
}

export function getAssignableRoles<T extends string>(
  actorRole: string | null | undefined,
  allRoles: readonly T[],
): T[] {
  if (!isOrgAdminRole(actorRole)) return [];
  const actorRank = getRoleRank(actorRole);
  return allRoles.filter((role) => getRoleRank(role) < actorRank);
}

export function isAuditLogsVisibleRole(role?: string | null): boolean {
  return isOrgAdminRole(role) || role === "ORG_MEMBER";
}
