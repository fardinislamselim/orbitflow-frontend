import {
  AppButton,
  AppCard,
  SectionContainer,
  StatusBadge,
  ThemeToggle,
} from "@/components/ui";
import { getDefaultHomeForRole } from "@/constants/routes";
import { verifySessionJwt } from "@/lib/auth/jwt";
import {
  orbitflowRadius,
  orbitflowSpacing,
  orbitflowTypography,
} from "@/theme/tokens";
import type { Metadata } from "next";
import { cookies } from "next/headers";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Access Restricted | OrbitFlow",
  description: "You do not have permission to access this page.",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function UnauthorizedPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string | string[] }>;
}) {
  const params = await searchParams;
  const fromPath = typeof params.from === "string" ? params.from : undefined;

  const cookieStore = await cookies();
  const accessToken = cookieStore.get("accessToken")?.value;
  const refreshToken = cookieStore.get("refreshToken")?.value;

  const session =
    (await verifySessionJwt(accessToken, process.env.JWT_ACCESS_SECRET)) ??
    (await verifySessionJwt(refreshToken, process.env.JWT_REFRESH_SECRET));

  const workspaceHome = getDefaultHomeForRole(session?.role);

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: "var(--of-surface)",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <header
        style={{
          padding: orbitflowSpacing.gutterMd,
          display: "flex",
          justifyContent: "flex-end",
        }}
      >
        <ThemeToggle />
      </header>

      <main
        style={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <SectionContainer maxWidth={520}>
          <AppCard padding="xl">
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                textAlign: "center",
                gap: orbitflowSpacing.gutterMd,
              }}
            >
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: orbitflowRadius.md,
                  backgroundColor: "var(--of-error-bg)",
                  color: "var(--of-error-fg)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 22,
                }}
              >
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                >
                  <rect
                    x="5"
                    y="11"
                    width="14"
                    height="10"
                    rx="2"
                    stroke="currentColor"
                    strokeWidth="2"
                  />
                  <path
                    d="M8 11V7a4 4 0 0 1 8 0v4"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              </div>

              <StatusBadge status="OVERDUE" label="403 · UNAUTHORIZED" />

              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: orbitflowSpacing.gutterXs,
                }}
              >
                <h1
                  style={{
                    margin: 0,
                    fontSize: orbitflowTypography.scale.headlineLg.fontSize,
                    fontWeight: orbitflowTypography.scale.headlineLg.fontWeight,
                    lineHeight: orbitflowTypography.scale.headlineLg.lineHeight,
                    letterSpacing:
                      orbitflowTypography.scale.headlineLg.letterSpacing,
                    color: "var(--of-on-surface)",
                  }}
                >
                  Access Restricted
                </h1>
                <p
                  style={{
                    margin: 0,
                    fontSize: orbitflowTypography.scale.bodyMd.fontSize,
                    lineHeight: orbitflowTypography.scale.bodyMd.lineHeight,
                    color: "var(--of-on-surface-secondary)",
                  }}
                >
                  Your current account role does not have permission to view{" "}
                  {fromPath ? (
                    <code
                      style={{
                        fontFamily: "var(--font-source-code-pro), monospace",
                        fontSize: orbitflowTypography.scale.labelMono.fontSize,
                        color: "var(--of-on-surface)",
                      }}
                    >
                      {fromPath}
                    </code>
                  ) : (
                    "this page"
                  )}
                  . Contact an organization administrator if you believe this is
                  an error.
                </p>
              </div>

              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: orbitflowSpacing.gutterSm,
                  marginTop: orbitflowSpacing.gutterSm,
                  width: "100%",
                }}
              >
                <Link href={workspaceHome}>
                  <AppButton variant="primary" size="large">
                    Go to My Workspace
                  </AppButton>
                </Link>
                <Link href="/login">
                  <AppButton variant="secondary" size="large">
                    Switch Account / Sign In
                  </AppButton>
                </Link>
              </div>
            </div>
          </AppCard>
        </SectionContainer>
      </main>
    </div>
  );
}
