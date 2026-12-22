import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import {
  AUTH_ROUTES,
  getDefaultHomeForRole,
  INTERNAL_PREFIXES,
  INVITATION_ROUTE,
  isClientRole,
  matchesRouteOrPrefix,
  NON_ADMIN_INTERNAL_ROLES,
  PROTECTED_PREFIXES,
  PUBLIC_PREFIXES,
  PUBLIC_ROUTES,
} from "@/constants/routes";
import { type JwtSessionPayload, verifySessionJwt } from "@/lib/auth/jwt";

const ACCESS_COOKIE_NAME = "accessToken";
const REFRESH_COOKIE_NAME = "refreshToken";

async function resolveSession(
  request: NextRequest,
): Promise<JwtSessionPayload | null> {
  const accessToken = request.cookies.get(ACCESS_COOKIE_NAME)?.value;
  const refreshToken = request.cookies.get(REFRESH_COOKIE_NAME)?.value;

  const accessSecret = process.env.JWT_ACCESS_SECRET;
  const refreshSecret = process.env.JWT_REFRESH_SECRET;

  const verifiedAccess = await verifySessionJwt(accessToken, accessSecret);
  if (verifiedAccess) {
    return verifiedAccess;
  }

  const verifiedRefresh = await verifySessionJwt(refreshToken, refreshSecret);
  if (verifiedRefresh) {
    return verifiedRefresh;
  }

  return null;
}

function redirectTo(request: NextRequest, targetPath: string): NextResponse {
  const url = new URL(targetPath, request.url);
  return NextResponse.redirect(url);
}

export async function proxy(request: NextRequest): Promise<NextResponse> {
  const { pathname, search } = request.nextUrl;

  if (pathname === INVITATION_ROUTE) {
    return NextResponse.next();
  }

  const isPublic =
    (PUBLIC_ROUTES as readonly string[]).includes(pathname) ||
    PUBLIC_PREFIXES.some((prefix) => matchesRouteOrPrefix(pathname, prefix));

  if (isPublic) {
    return NextResponse.next();
  }

  const session = await resolveSession(request);
  const isAuthRoute = (AUTH_ROUTES as readonly string[]).includes(pathname);

  if (isAuthRoute) {
    if (
      pathname === "/login" &&
      request.nextUrl.searchParams.get("sessionExpired") === "1"
    ) {
      const response = NextResponse.next();
      response.cookies.delete(ACCESS_COOKIE_NAME);
      response.cookies.delete(REFRESH_COOKIE_NAME);
      return response;
    }
    if (session) {
      return redirectTo(request, getDefaultHomeForRole(session.role));
    }
    return NextResponse.next();
  }

  const isProtected = PROTECTED_PREFIXES.some((prefix) =>
    matchesRouteOrPrefix(pathname, prefix),
  );

  if (!isProtected) {
    return NextResponse.next();
  }

  if (!session) {
    const target = `${pathname}${search}`;
    return redirectTo(
      request,
      `/login?redirect=${encodeURIComponent(target)}`,
    );
  }

  const effectiveRole = session.orgRole ?? session.role;

  if (matchesRouteOrPrefix(pathname, "/admin")) {
    if (session.role !== "SUPER_ADMIN") {
      return redirectTo(
        request,
        `/unauthorized?from=${encodeURIComponent(pathname)}`,
      );
    }
    return NextResponse.next();
  }

  if (matchesRouteOrPrefix(pathname, "/settings/billing")) {
    if (
      isClientRole(effectiveRole) ||
      (effectiveRole &&
        (NON_ADMIN_INTERNAL_ROLES as readonly string[]).includes(effectiveRole))
    ) {
      return redirectTo(
        request,
        `/unauthorized?from=${encodeURIComponent(pathname)}`,
      );
    }
    return NextResponse.next();
  }

  const isClientAllowedSettingsRoute =
    pathname === "/settings/audit-logs" || pathname === "/settings/profile";

  const isInternalRoute = INTERNAL_PREFIXES.some((prefix) =>
    matchesRouteOrPrefix(pathname, prefix),
  );

  if (
    isInternalRoute &&
    isClientRole(effectiveRole) &&
    !isClientAllowedSettingsRoute
  ) {
    return redirectTo(
      request,
      `/unauthorized?from=${encodeURIComponent(pathname)}`,
    );
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|icon.svg|assets|robots.txt|sitemap.xml|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js|map)$).*)",
  ],
};
