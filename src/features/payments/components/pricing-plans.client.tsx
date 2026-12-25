"use client";

import { CheckOutlined } from "@ant-design/icons";
import Link from "next/link";
import { AppButton, AppCard, StatusBadge } from "@/components/ui";
import { orbitflowSpacing, orbitflowTypography } from "@/theme/tokens";

interface PlanItem {
  name: string;
  description: string;
  price: string;
  periodLabel: string;
  highlighted?: boolean;
  badge?: string;
  features: readonly string[];
  ctaLabel: string;
  ctaHref: string;
}

// Plan quotas below mirror backend/src/app/modules/payments/payments.service.ts PLAN_LIMITS.
const PLANS: readonly PlanItem[] = [
  {
    name: "Free",
    description: "For small internal teams getting started.",
    price: "$0",
    periodLabel: "/ mo",
    features: [
      "Up to 5 members",
      "500 MB storage",
      "100,000 AI tokens",
      "Basic Kanban boards",
    ],
    ctaLabel: "Get Started",
    ctaHref: "/register",
  },
  {
    name: "Pro",
    description: "For studios & agencies running client portals.",
    price: "$29",
    periodLabel: "/ mo",
    highlighted: true,
    badge: "Most Popular",
    features: [
      "Up to 50 members",
      "10 GB (10,240 MB) storage",
      "2,000,000 AI tokens",
      "Deliverable Versioning & Client Portal",
    ],
    ctaLabel: "Upgrade to Pro",
    ctaHref: "/register?plan=pro",
  },
  {
    name: "Enterprise",
    description: "For multi-org delivery & compliance teams.",
    price: "Custom",
    periodLabel: "",
    features: [
      "Custom member & storage limits",
      "Priority support",
      "Custom SLA",
      "Dedicated audit logs",
    ],
    ctaLabel: "Contact Sales",
    ctaHref: "/about",
  },
];

export function PricingPlans() {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: orbitflowSpacing.gutterXl,
      }}
    >
      <section aria-label="Pricing Plans" className="of-grid-3">
        {PLANS.map((plan) => (
          <AppCard
            key={plan.name}
            highlighted={plan.highlighted}
            padding="xl"
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              gap: orbitflowSpacing.gutterLg,
            }}
          >
            <div
              style={{
                display: "flex",
                flexDirection: "column",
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
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: orbitflowSpacing.gutterSm,
                  }}
                >
                  <h2
                    style={{
                      fontSize: orbitflowTypography.scale.titleMd.fontSize,
                      fontWeight: orbitflowTypography.scale.titleMd.fontWeight,
                      color: "var(--of-on-surface)",
                    }}
                  >
                    {plan.name}
                  </h2>
                  {plan.badge ? (
                    <StatusBadge status="INTERNAL" label={plan.badge} />
                  ) : null}
                </div>
                <p
                  style={{
                    fontSize: orbitflowTypography.scale.bodyMd.fontSize,
                    lineHeight: orbitflowTypography.scale.bodyMd.lineHeight,
                    color: "var(--of-on-surface-muted)",
                  }}
                >
                  {plan.description}
                </p>
              </div>

              <div
                style={{
                  display: "flex",
                  alignItems: "baseline",
                  gap: orbitflowSpacing.gutterXs,
                  paddingTop: orbitflowSpacing.gutterXs,
                }}
              >
                <span
                  style={{
                    fontSize: orbitflowTypography.scale.kpiLg.fontSize,
                    fontWeight: orbitflowTypography.scale.kpiLg.fontWeight,
                    lineHeight: orbitflowTypography.scale.kpiLg.lineHeight,
                    letterSpacing:
                      orbitflowTypography.scale.kpiLg.letterSpacing,
                    fontVariantNumeric: "tabular-nums",
                    color: "var(--of-on-surface)",
                  }}
                >
                  {plan.price}
                </span>
                {plan.periodLabel ? (
                  <span
                    style={{
                      fontSize: orbitflowTypography.scale.bodyMd.fontSize,
                      color: "var(--of-on-surface-muted)",
                    }}
                  >
                    {plan.periodLabel}
                  </span>
                ) : null}
              </div>

              <ul
                style={{
                  listStyle: "none",
                  paddingTop: orbitflowSpacing.gutterMd,
                  borderTop: "1px solid var(--of-border-subtle)",
                  display: "flex",
                  flexDirection: "column",
                  gap: orbitflowSpacing.gutterSm,
                }}
              >
                {plan.features.map((feature) => (
                  <li
                    key={feature}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: orbitflowSpacing.gutterSm,
                    }}
                  >
                    <CheckOutlined
                      style={{
                        fontSize: 14,
                        color: plan.highlighted
                          ? "var(--of-primary)"
                          : "var(--of-client-fg)",
                      }}
                    />
                    <span
                      style={{
                        fontSize: orbitflowTypography.scale.bodyMd.fontSize,
                        lineHeight: orbitflowTypography.scale.bodyMd.lineHeight,
                        color: "var(--of-on-surface-secondary)",
                      }}
                    >
                      {feature}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <Link href={plan.ctaHref} style={{ display: "block" }}>
              <AppButton
                variant={plan.highlighted ? "primary" : "secondary"}
                block
              >
                {plan.ctaLabel}
              </AppButton>
            </Link>
          </AppCard>
        ))}
      </section>
    </div>
  );
}
