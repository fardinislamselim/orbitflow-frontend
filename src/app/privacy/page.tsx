import type { Metadata } from "next";
import { PublicFooter } from "@/components/layout/public-footer";
import { PublicNavbar } from "@/components/layout/public-navbar";
import { AppCard, SectionContainer } from "@/components/ui";
import { orbitflowSpacing, orbitflowTypography } from "@/theme/tokens";

export const metadata: Metadata = {
  title: "Privacy Policy — OrbitFlow",
  description:
    "Draft privacy information for OrbitFlow, pending team and legal review.",
};

const POLICY_SECTIONS = [
  {
    heading: "1. Data We Collect",
    body: "We collect only the information required to operate your OrbitFlow organization: account profile details (name, email address), organization and workspace metadata, project tasks, deliverable files, comments, and billing records.",
  },
  {
    heading: "2. Multi-Tenant Isolation",
    body: "Every workspace and project in OrbitFlow is strictly scoped to its parent organization. Requests are authenticated and authorized against organization membership and 6-tier role-based access control (RBAC) policies.",
  },
  {
    heading: "3. Visibility Controls",
    body: "Items marked INTERNAL are restricted to organization team members and are never exposed to client guest sessions. Only items explicitly tagged CLIENT_VISIBLE appear inside the Client Portal.",
  },
  {
    heading: "4. Cookies & Sessions",
    body: "OrbitFlow uses HTTP-only session cookies for authentication and refresh-token rotation, along with local browser preferences (such as your light or dark theme selection). We do not sell personal data or run third-party ad trackers.",
  },
  {
    heading: "5. Data Retention",
    body: "Organization administrators can archive or delete projects and workspaces at any time. Upon organization deletion, associated operational data is removed from active storage according to our retention schedule.",
  },
  {
    heading: "6. Contact",
    body: "A verified privacy contact method will be added after team review.",
  },
] as const;

export default function PrivacyPage() {
  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        backgroundColor: "var(--of-surface)",
      }}
    >
      <PublicNavbar />

      <main
        style={{
          flex: 1,
          paddingBlock: orbitflowSpacing.gutterXl,
        }}
      >
        <SectionContainer
          maxWidth={760}
          style={{
            display: "flex",
            flexDirection: "column",
            gap: orbitflowSpacing.gutterLg,
          }}
        >
          <header
            style={{
              paddingTop: orbitflowSpacing.gutterMd,
              display: "flex",
              flexDirection: "column",
              gap: orbitflowSpacing.gutterXs,
            }}
          >
            <h1
              style={{
                fontSize: orbitflowTypography.scale.kpiLg.fontSize,
                fontWeight: orbitflowTypography.scale.kpiLg.fontWeight,
                lineHeight: orbitflowTypography.scale.kpiLg.lineHeight,
                letterSpacing: orbitflowTypography.scale.kpiLg.letterSpacing,
                color: "var(--of-on-surface)",
              }}
            >
              Privacy Policy
            </h1>
            <p
              style={{
                fontSize: orbitflowTypography.scale.labelSm.fontSize,
                color: "var(--of-on-surface-muted)",
              }}
            >
              Draft for team and legal review. These statements are not an
              approved privacy policy.
            </p>
          </header>

          <AppCard
            padding="xl"
            style={{
              display: "flex",
              flexDirection: "column",
              gap: orbitflowSpacing.gutterLg,
            }}
          >
            {POLICY_SECTIONS.map((section) => (
              <section
                key={section.heading}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: orbitflowSpacing.gutterXs,
                }}
              >
                <h2
                  style={{
                    fontSize: orbitflowTypography.scale.titleMd.fontSize,
                    fontWeight: orbitflowTypography.scale.titleMd.fontWeight,
                    color: "var(--of-on-surface)",
                  }}
                >
                  {section.heading}
                </h2>
                <p
                  style={{
                    fontSize: orbitflowTypography.scale.bodyMd.fontSize,
                    lineHeight: "22px",
                    color: "var(--of-on-surface-secondary)",
                  }}
                >
                  {section.body}
                </p>
              </section>
            ))}
          </AppCard>
        </SectionContainer>
      </main>

      <PublicFooter />
    </div>
  );
}
