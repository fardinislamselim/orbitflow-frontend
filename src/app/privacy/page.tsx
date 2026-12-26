import type { Metadata } from "next";
import Link from "next/link";
import { PublicFooter } from "@/components/layout/public-footer";
import { PublicNavbar } from "@/components/layout/public-navbar";
import { AppCard, SectionContainer } from "@/components/ui";
import { orbitflowSpacing, orbitflowTypography } from "@/theme/tokens";

export const metadata: Metadata = {
  title: "Privacy Policy — OrbitFlow",
  description:
    "OrbitFlow privacy policy draft. Data practices and contact details require team and legal review.",
};

const REVIEW_TOPICS = [
  "Which account, organization, project, and billing data is collected",
  "How access controls and client visibility work",
  "Which cookies and local preferences are used",
  "How long data is retained and how requests are handled",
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
      <main style={{ flex: 1, paddingBlock: orbitflowSpacing.gutterXl }}>
        <SectionContainer
          maxWidth={760}
          style={{
            display: "flex",
            flexDirection: "column",
            gap: orbitflowSpacing.gutterLg,
          }}
        >
          <header>
            <h1
              style={{
                color: "var(--of-on-surface)",
                fontSize: orbitflowTypography.scale.kpiLg.fontSize,
                lineHeight: orbitflowTypography.scale.kpiLg.lineHeight,
                marginBottom: orbitflowSpacing.gutterSm,
              }}
            >
              Privacy Policy
            </h1>
            <p
              style={{
                color: "var(--of-on-surface-secondary)",
                fontSize: orbitflowTypography.scale.bodyMd.fontSize,
                lineHeight: orbitflowTypography.scale.bodyMd.lineHeight,
              }}
            >
              Draft for team and legal review. This page does not yet state an
              approved privacy policy.
            </p>
          </header>
          <AppCard padding="xl">
            <h2
              style={{
                color: "var(--of-on-surface)",
                fontSize: orbitflowTypography.scale.titleMd.fontSize,
                fontWeight: orbitflowTypography.scale.titleMd.fontWeight,
                marginBottom: orbitflowSpacing.gutterSm,
              }}
            >
              Topics awaiting confirmation
            </h2>
            <ul
              style={{
                paddingLeft: orbitflowSpacing.gutterLg,
                color: "var(--of-on-surface-secondary)",
                fontSize: orbitflowTypography.scale.bodyMd.fontSize,
                lineHeight: orbitflowTypography.scale.bodyMd.lineHeight,
              }}
            >
              {REVIEW_TOPICS.map((topic) => (
                <li key={topic}>{topic}</li>
              ))}
            </ul>
          </AppCard>
          <p
            style={{
              color: "var(--of-on-surface-secondary)",
              fontSize: orbitflowTypography.scale.bodyMd.fontSize,
            }}
          >
            The team will add an approved contact method to the{" "}
            <Link href="/contact">contact page</Link>.
          </p>
        </SectionContainer>
      </main>
      <PublicFooter />
    </div>
  );
}
