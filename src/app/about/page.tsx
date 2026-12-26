import type { Metadata } from "next";
import Link from "next/link";
import { PublicFooter } from "@/components/layout/public-footer";
import { PublicNavbar } from "@/components/layout/public-navbar";
import { AppCard, SectionContainer, StatusBadge } from "@/components/ui";
import {
  orbitflowRadius,
  orbitflowSpacing,
  orbitflowTypography,
} from "@/theme/tokens";

export const metadata: Metadata = {
  title: "About — OrbitFlow",
  description:
    "Learn how OrbitFlow brings team delivery and client review into one workspace.",
};

const PRINCIPLES = [
  {
    title: "Clear visibility",
    description:
      "Keep internal discussion separate from updates that clients can see.",
  },
  {
    title: "Focused work",
    description:
      "Bring workspaces, projects, tasks, and deliverables into a consistent flow.",
  },
  {
    title: "Structured review",
    description:
      "Give client approvers a place to review deliverables and request changes.",
  },
] as const;

export default function AboutPage() {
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
          maxWidth={840}
          style={{
            display: "flex",
            flexDirection: "column",
            gap: orbitflowSpacing.gutterXl,
          }}
        >
          <section
            aria-labelledby="about-title"
            style={{
              paddingTop: orbitflowSpacing.gutterMd,
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-start",
              gap: orbitflowSpacing.gutterSm,
            }}
          >
            <StatusBadge status="ACTIVE" label="ABOUT ORBITFLOW" />
            <h1
              id="about-title"
              style={{
                fontSize: orbitflowTypography.scale.kpiLg.fontSize,
                fontWeight: orbitflowTypography.scale.kpiLg.fontWeight,
                lineHeight: orbitflowTypography.scale.kpiLg.lineHeight,
                letterSpacing: orbitflowTypography.scale.kpiLg.letterSpacing,
                color: "var(--of-on-surface)",
              }}
            >
              One place for team delivery and client review.
            </h1>
            <p
              style={{
                fontSize: orbitflowTypography.scale.bodyMd.fontSize,
                lineHeight: "24px",
                color: "var(--of-on-surface-secondary)",
              }}
            >
              OrbitFlow helps teams organize projects and tasks while giving
              clients a dedicated place to review deliverables. Visibility
              controls keep internal comments separate from client-facing
              updates.
            </p>
          </section>

          <section
            aria-label="Core Principles"
            style={{
              display: "flex",
              flexDirection: "column",
              gap: orbitflowSpacing.gutterMd,
            }}
          >
            <h2
              style={{
                fontSize: orbitflowTypography.scale.headlineLg.fontSize,
                fontWeight: orbitflowTypography.scale.headlineLg.fontWeight,
                lineHeight: orbitflowTypography.scale.headlineLg.lineHeight,
                color: "var(--of-on-surface)",
              }}
            >
              What guides the product
            </h2>

            <div className="of-grid-3">
              {PRINCIPLES.map((item) => (
                <AppCard
                  key={item.title}
                  padding="lg"
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: orbitflowSpacing.gutterSm,
                  }}
                >
                  <h3
                    style={{
                      fontSize: orbitflowTypography.scale.titleMd.fontSize,
                      fontWeight: orbitflowTypography.scale.titleMd.fontWeight,
                      color: "var(--of-on-surface)",
                    }}
                  >
                    {item.title}
                  </h3>
                  <p
                    style={{
                      fontSize: orbitflowTypography.scale.bodyMd.fontSize,
                      lineHeight: orbitflowTypography.scale.bodyMd.lineHeight,
                      color: "var(--of-on-surface-secondary)",
                    }}
                  >
                    {item.description}
                  </p>
                </AppCard>
              ))}
            </div>
          </section>

          <section aria-labelledby="about-team-title">
            <AppCard
              padding="xl"
              style={{
                display: "flex",
                flexDirection: "column",
                gap: orbitflowSpacing.gutterSm,
                backgroundColor: "var(--of-surface-card)",
              }}
            >
              <p
                style={{
                  color: "var(--of-primary)",
                  fontSize: orbitflowTypography.scale.labelSm.fontSize,
                  fontWeight: orbitflowTypography.scale.labelSm.fontWeight,
                }}
              >
                THE TEAM
              </p>
              <h2
                id="about-team-title"
                style={{
                  fontSize: orbitflowTypography.scale.headlineLg.fontSize,
                  fontWeight: orbitflowTypography.scale.headlineLg.fontWeight,
                  color: "var(--of-on-surface)",
                }}
              >
                Built by Team Dev Forge
              </h2>
              <p
                style={{
                  fontSize: orbitflowTypography.scale.bodyMd.fontSize,
                  lineHeight: orbitflowTypography.scale.bodyMd.lineHeight,
                  color: "var(--of-on-surface-secondary)",
                }}
              >
                OrbitFlow is our team project for bringing internal project
                delivery and client review into a clearer workflow. We are
                shaping the public experience around the same calm visual system
                used across the product.
              </p>
              <Link
                href="/features"
                style={{
                  alignSelf: "flex-start",
                  color: "var(--of-primary)",
                  fontSize: orbitflowTypography.scale.bodyMdMedium.fontSize,
                  fontWeight: orbitflowTypography.scale.bodyMdMedium.fontWeight,
                }}
              >
                Explore the features →
              </Link>
            </AppCard>
          </section>

          <AppCard
            padding="lg"
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: orbitflowSpacing.gutterMd,
            }}
          >
            <div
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
                Ready to explore OrbitFlow?
              </h2>
              <p
                style={{
                  fontSize: orbitflowTypography.scale.bodyMd.fontSize,
                  color: "var(--of-on-surface-secondary)",
                }}
              >
                Explore the features or get started with a workspace.
              </p>
            </div>

            <Link
              href="/register"
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                padding: "8px 16px",
                borderRadius: orbitflowRadius.sm,
                backgroundColor: "var(--of-primary)",
                color: "var(--of-on-primary)",
                fontSize: orbitflowTypography.scale.bodyMdMedium.fontSize,
                fontWeight: orbitflowTypography.scale.bodyMdMedium.fontWeight,
              }}
            >
              Get Started
            </Link>
          </AppCard>
        </SectionContainer>
      </main>

      <PublicFooter />
    </div>
  );
}
