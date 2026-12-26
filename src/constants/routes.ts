export const PUBLIC_ROUTES = [
  "/",
  "/pricing",
  "/about",
  "/features",
  "/contact",
  "/privacy",
  "/privacy-policy",
  "/terms",
  "/unauthorized",
] as const;

export const PUBLIC_PREFIXES = ["/payment"] as const;

export const AUTH_ROUTES = [
  "/login",
  "/register",
  "/verify-email",
  "/set-password",
  "/forgot-password",
  "/verify-reset-otp",
  "/reset-password",
] as const;

export const INVITATION_ROUTE = "/accept-invitation";

export const PROTECTED_PREFIXES = [
  "/dashboard",
  "/my-work",
  "/portal",
  "/admin",
  "/workspaces",
  "/projects",
  "/deliverables",
  "/notifications",
  "/settings",
] as const;

export const INTERNAL_PREFIXES = [
  "/dashboard",
  "/my-work",
  "/workspaces",
  "/projects",
  "/deliverables",
  "/notifications",
  "/settings",
] as const;

export const CLIENT_ROLES = [
  "CLIENT",
  "CLIENT_APPROVER",
  "CLIENT_VIEWER",
] as const;

export const NON_ADMIN_INTERNAL_ROLES = [
  "ORG_MEMBER",
  "PROJECT_MANAGER",
  "TEAM_MEMBER",
  "MEMBER",
] as const;

export function isClientRole(role?: string | null): boolean {
  if (!role) return false;
  return (CLIENT_ROLES as readonly string[]).includes(role);
}

export function getDefaultHomeForRole(role?: string | null): string {
  if (role === "SUPER_ADMIN") {
    return "/admin";
  }
  if (isClientRole(role)) {
    return "/portal";
  }
  return "/dashboard";
}

export function matchesRouteOrPrefix(
  pathname: string,
  prefix: string,
): boolean {
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}
