import Link from "next/link";
import { AppCard } from "@/components/ui";
import { orbitflowSpacing, orbitflowTypography } from "@/theme/tokens";

const PLANS = [
  {
    name: "Free",
    description: "A starting tier for organizations setting up their work.",
  },
  {
    name: "Pro",
    description: "An upgrade option for organizations managing more work.",
  },
] as const;

export function PricingPageContent() {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: orbitflowSpacing.gutterXl,
      }}
    >
      <header style={{ textAlign: "center" }}>
        <h1
          style={{
            color: "var(--of-on-surface)",
            fontSize: orbitflowTypography.scale.kpiLg.fontSize,
            lineHeight: orbitflowTypography.scale.kpiLg.lineHeight,
            marginBottom: orbitflowSpacing.gutterSm,
          }}
        >
          Choose a plan for your team
        </h1>
        <p
          style={{
            color: "var(--of-on-surface-secondary)",
            fontSize: orbitflowTypography.scale.bodyMd.fontSize,
            lineHeight: orbitflowTypography.scale.bodyMd.lineHeight,
          }}
        >
          Explore Free and Pro. Prices, limits, and plan-specific capabilities
          need team confirmation before publication.
        </p>
      </header>

      <section aria-label="Available plan tiers" className="of-grid-2">
        {PLANS.map((plan) => (
          <AppCard key={plan.name} padding="lg">
            <h2
              style={{
                color: "var(--of-on-surface)",
                fontSize: orbitflowTypography.scale.titleMd.fontSize,
                fontWeight: orbitflowTypography.scale.titleMd.fontWeight,
                marginBottom: orbitflowSpacing.gutterSm,
              }}
            >
              {plan.name}
            </h2>
            <p
              style={{
                color: "var(--of-on-surface-secondary)",
                fontSize: orbitflowTypography.scale.bodyMd.fontSize,
                lineHeight: orbitflowTypography.scale.bodyMd.lineHeight,
              }}
            >
              {plan.description}
            </p>
          </AppCard>
        ))}
      </section>

      <p
        style={{
          textAlign: "center",
          color: "var(--of-on-surface-secondary)",
          fontSize: orbitflowTypography.scale.bodyMd.fontSize,
        }}
      >
        Ready to begin? <Link href="/register">Get started</Link>.
      </p>
    </div>
  );
}
