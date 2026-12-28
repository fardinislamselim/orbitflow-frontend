import Link from "next/link";
import {
  orbitflowRadius,
  orbitflowSpacing,
  orbitflowTypography,
} from "@/theme/tokens";

const PLANS = [
  {
    name: "Starter",
    badge: "FREE",
    price: "$0",
    period: "forever",
    description:
      "For small teams setting up structured workspaces and client reviews.",
    highlighted: false,
    ctaLabel: "Start Free",
    ctaHref: "/register",
    specs: [
      "Up to 5 active organization seats",
      "500 MB deliverable & asset storage",
      "25,000 monthly AI tokens",
      "Kanban boards, Gantt & Client Portal",
    ],
  },
  {
    name: "Pro",
    badge: "RECOMMENDED",
    price: "$29",
    period: "/ organization / month",
    description:
      "For growing agencies running multiple client portals and AI workflows.",
    highlighted: true,
    ctaLabel: "Upgrade in Billing",
    ctaHref: "/pricing",
    specs: [
      "Up to 50 active organization seats",
      "50 GB deliverable & asset storage",
      "250,000 monthly AI tokens",
      "Stripe subscription & invoice history",
    ],
  },
  {
    name: "Enterprise",
    badge: "CUSTOM",
    price: "Custom",
    period: "annual agreement",
    description:
      "For multi-brand organizations needing custom quotas and dedicated onboarding.",
    highlighted: false,
    ctaLabel: "Contact Team",
    ctaHref: "/contact",
    specs: [
      "Unlimited seats & workspaces",
      "Custom storage & AI token quotas",
      "Dedicated RLS & audit compliance",
      "Priority engineering support",
    ],
  },
] as const;

export function PricingSection() {
  return (
    <section id="pricing" aria-labelledby="landing-pricing-title">
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          gap: 8,
          marginBottom: orbitflowSpacing.gutterLg,
        }}
      >
        <span
          style={{
            fontSize: 11,
            fontWeight: 600,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            color: "var(--of-primary)",
          }}
        >
          Pricing
        </span>
        <h2
          id="landing-pricing-title"
          style={{
            fontSize: orbitflowTypography.scale.headlineLg.fontSize,
            fontWeight: orbitflowTypography.scale.headlineLg.fontWeight,
            letterSpacing: "-0.02em",
            color: "var(--of-on-surface)",
          }}
        >
          Transparent quotas that scale with your organization
        </h2>
      </div>

      <div className="of-grid-3">
        {PLANS.map((plan) => (
          <div
            key={plan.name}
            style={{
              padding: 24,
              borderRadius: orbitflowRadius.lg,
              border: plan.highlighted
                ? "1.5px solid var(--of-primary)"
                : "1px solid var(--of-border)",
              backgroundColor: "var(--of-surface-card)",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              gap: 20,
            }}
          >
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <h3
                  style={{
                    fontSize: 18,
                    fontWeight: 600,
                    color: "var(--of-on-surface)",
                  }}
                >
                  {plan.name}
                </h3>
                <span
                  style={{
                    padding: "2px 8px",
                    borderRadius: 4,
                    backgroundColor: plan.highlighted
                      ? "var(--of-internal-bg)"
                      : "var(--of-surface)",
                    color: plan.highlighted
                      ? "var(--of-internal-fg)"
                      : "var(--of-on-surface-muted)",
                    border: "1px solid var(--of-border)",
                    fontSize: 10,
                    fontWeight: 600,
                    fontFamily: "var(--font-source-code-pro), monospace",
                  }}
                >
                  {plan.badge}
                </span>
              </div>

              <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
                <span
                  style={{
                    fontSize: 30,
                    fontWeight: 700,
                    letterSpacing: "-0.02em",
                    color: "var(--of-on-surface)",
                  }}
                >
                  {plan.price}
                </span>
                <span
                  style={{ fontSize: 12, color: "var(--of-on-surface-muted)" }}
                >
                  {plan.period}
                </span>
              </div>

              <p
                style={{
                  fontSize: 13,
                  lineHeight: "19px",
                  color: "var(--of-on-surface-secondary)",
                }}
              >
                {plan.description}
              </p>

              <ul
                style={{
                  margin: 0,
                  paddingLeft: 18,
                  paddingTop: 8,
                  borderTop: "1px solid var(--of-border)",
                  display: "flex",
                  flexDirection: "column",
                  gap: 8,
                  fontSize: 13,
                  color: "var(--of-on-surface-secondary)",
                }}
              >
                {plan.specs.map((spec) => (
                  <li key={spec}>{spec}</li>
                ))}
              </ul>
            </div>

            <Link
              href={plan.ctaHref}
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                padding: "9px 16px",
                borderRadius: orbitflowRadius.sm,
                backgroundColor: plan.highlighted
                  ? "var(--of-primary)"
                  : "var(--of-surface)",
                border: plan.highlighted
                  ? "1px solid var(--of-primary)"
                  : "1px solid var(--of-border)",
                color: plan.highlighted
                  ? "var(--of-on-primary)"
                  : "var(--of-on-surface)",
                fontSize: 13,
                fontWeight: 600,
              }}
            >
              {plan.ctaLabel}
            </Link>
          </div>
        ))}
      </div>
    </section>
  );
}
