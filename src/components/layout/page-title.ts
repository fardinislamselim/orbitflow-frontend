// Longest match first: "/dashboard/capacity" must win over "/dashboard".
const PAGE_TITLES: readonly (readonly [prefix: string, title: string])[] = [
  ["/dashboard/capacity", "Team Capacity"],
  ["/dashboard", "Dashboard"],
  ["/my-work", "My Work"],
  ["/notifications", "Notifications"],
  ["/workspaces", "Workspaces"],
  ["/projects", "Projects"],
  ["/deliverables", "Deliverables"],
  ["/portal", "Client Portal"],
  ["/admin", "Admin Console"],
  ["/settings/members", "Members"],
  ["/settings/billing", "Billing"],
  ["/settings/audit-logs", "Audit Logs"],
  ["/settings/profile", "Profile & Security"],
  ["/settings", "Settings"],
];

/** Title the top bar shows for a page. */
export function getPageTitle(pathname: string): string {
  const match = PAGE_TITLES.find(
    ([prefix]) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
  return match?.[1] ?? "Workspace";
}
