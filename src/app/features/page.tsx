import type { Metadata } from "next";
import { PublicFooter } from "@/components/layout/public-footer";
import { PublicNavbar } from "@/components/layout/public-navbar";
import { AppCard, SectionContainer } from "@/components/ui";
import { orbitflowSpacing, orbitflowTypography } from "@/theme/tokens";

export const metadata: Metadata = {
  title: "Features — OrbitFlow",
  description:
    "Explore OrbitFlow features for private team work, client collaboration, project planning, and controlled deliverable approvals.",
};

const FEATURES = [
  {
    title: "Dual Workspaces",
    description:
      "Keep internal engineering tasks private while sharing curated milestones in a branded client portal.",
  },
  {
    title: "Smart Kanban & Gantt",
    description:
      "Switch between sprint boards and dependency timelines without duplicating tasks or status updates.",
  },
  {
    title: "Client Deliverable Lock",
    description:
      "Freeze approved versions with timestamped sign-offs so scope changes stay structured and auditable.",
  },
] as const;

export default function FeaturesPage() {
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
          style={{
            display: "flex",
            flexDirection: "column",
            gap: orbitflowSpacing.gutterXl,
          }}
        >
          <section
            aria-labelledby="features-title"
            style={{
              paddingTop: orbitflowSpacing.gutterMd,
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-start",
              gap: orbitflowSpacing.gutterSm,
            }}
          >
            <h1
              id="features-title"
              style={{
                fontSize: orbitflowTypography.scale.kpiLg.fontSize,
                fontWeight: orbitflowTypography.scale.kpiLg.fontWeight,
                lineHeight: orbitflowTypography.scale.kpiLg.lineHeight,
                letterSpacing: orbitflowTypography.scale.kpiLg.letterSpacing,
                color: "var(--of-on-surface)",
              }}
            >
              Everything your team needs to deliver together.
            </h1>
            <p
              style={{
                maxWidth: 720,
                fontSize: orbitflowTypography.scale.bodyMd.fontSize,
                lineHeight: "24px",
                color: "var(--of-on-surface-secondary)",
              }}
            >
              Keep engineering work organized, give clients a clear view of
              progress, and make approvals part of the delivery workflow.
            </p>
          </section>

          <section aria-label="OrbitFlow features" className="of-grid-3">
            {FEATURES.map((feature) => (
              <AppCard
                key={feature.title}
                padding="lg"
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: orbitflowSpacing.gutterSm,
                }}
              >
                <h2
                  style={{
                    fontSize: orbitflowTypography.scale.titleMd.fontSize,
                    fontWeight: orbitflowTypography.scale.titleMd.fontWeight,
                    lineHeight: orbitflowTypography.scale.titleMd.lineHeight,
                    letterSpacing:
                      orbitflowTypography.scale.titleMd.letterSpacing,
                    color: "var(--of-on-surface)",
                  }}
                >
                  {feature.title}
                </h2>
                <p
                  style={{
                    fontSize: orbitflowTypography.scale.bodyMd.fontSize,
                    lineHeight: orbitflowTypography.scale.bodyMd.lineHeight,
                    color: "var(--of-on-surface-secondary)",
                  }}
                >
                  {feature.description}
                </p>
              </AppCard>
            ))}
          </section>
        </SectionContainer>
      </main>

      <PublicFooter />
    </div>
  );
}
