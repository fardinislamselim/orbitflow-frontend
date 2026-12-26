import type { Metadata } from "next";
import Link from "next/link";
import { PublicFooter } from "@/components/layout/public-footer";
import { PublicNavbar } from "@/components/layout/public-navbar";
import { AppCard, SectionContainer } from "@/components/ui";
import { orbitflowSpacing, orbitflowTypography } from "@/theme/tokens";

export const metadata: Metadata = {
  title: "Terms — OrbitFlow",
  description: "OrbitFlow terms draft awaiting team and legal review.",
};

const REVIEW_TOPICS = [
  "Who may create an account and manage an organization",
  "How subscriptions, payments, and cancellations will work",
  "Responsibilities for project content and client access",
  "Support, service availability, and dispute handling",
] as const;

export default function TermsPage() {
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
              Terms
            </h1>
            <p
              style={{
                color: "var(--of-on-surface-secondary)",
                fontSize: orbitflowTypography.scale.bodyMd.fontSize,
                lineHeight: orbitflowTypography.scale.bodyMd.lineHeight,
              }}
            >
              Draft for team and legal review. Binding terms have not been
              approved for publication.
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
            For product details, see <Link href="/features">features</Link> and{" "}
            <Link href="/pricing">pricing</Link>.
          </p>
        </SectionContainer>
      </main>
      <PublicFooter />
    </div>
  );
}
