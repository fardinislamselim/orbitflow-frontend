import Link from "next/link";
import { AppCard } from "@/components/ui";
import {
  orbitflowRadius,
  orbitflowSpacing,
  orbitflowTypography,
} from "@/theme/tokens";

const PLAN_PREVIEW = [
  {
    name: "Free",
    description: "A starting tier for an organization setting up its work.",
  },
  {
    name: "Pro",
    description: "An upgrade option for organizations managing more work.",
  },
] as const;

export function PricingSection() {
  return (
    <section id="pricing" aria-labelledby="landing-pricing-title">
      <div
        style={{
          textAlign: "center",
          marginBottom: orbitflowSpacing.gutterLg,
        }}
      >
        <h2
          id="landing-pricing-title"
          style={{
            fontSize: orbitflowTypography.scale.headlineLg.fontSize,
            fontWeight: orbitflowTypography.scale.headlineLg.fontWeight,
            color: "var(--of-on-surface)",
          }}
        >
          Start with Free, explore Pro
        </h2>
      </div>

      <div className="of-grid-2">
        {PLAN_PREVIEW.map((plan) => (
          <AppCard key={plan.name} padding="lg">
            <h3
              style={{
                fontSize: orbitflowTypography.scale.titleMd.fontSize,
                fontWeight: orbitflowTypography.scale.titleMd.fontWeight,
                color: "var(--of-on-surface)",
                marginBottom: orbitflowSpacing.gutterSm,
              }}
            >
              {plan.name}
            </h3>
            <p
              style={{
                fontSize: orbitflowTypography.scale.bodyMd.fontSize,
                lineHeight: orbitflowTypography.scale.bodyMd.lineHeight,
                color: "var(--of-on-surface-secondary)",
              }}
            >
              {plan.description}
            </p>
          </AppCard>
        ))}
      </div>

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: orbitflowSpacing.gutterSm,
          marginTop: orbitflowSpacing.gutterLg,
          textAlign: "center",
        }}
      >
        <Link
          href="/pricing"
          style={{
            display: "inline-flex",
            padding: "8px 16px",
            borderRadius: orbitflowRadius.sm,
            backgroundColor: "var(--of-primary)",
            color: "var(--of-on-primary)",
            fontSize: orbitflowTypography.scale.bodyMdMedium.fontSize,
            fontWeight: orbitflowTypography.scale.bodyMdMedium.fontWeight,
          }}
        >
          View pricing
        </Link>
        <p
          style={{
            fontSize: orbitflowTypography.scale.labelSm.fontSize,
            color: "var(--of-on-surface-muted)",
          }}
        >
          Plan prices and limits on the pricing page await team confirmation.
        </p>
      </div>
    </section>
  );
}
