import type { Metadata } from "next";
import { PublicFooter } from "@/components/layout/public-footer";
import { PublicNavbar } from "@/components/layout/public-navbar";
import { AppCard, SectionContainer } from "@/components/ui";
import { PricingPlans } from "@/features/payments/components/pricing-plans.client";
import { orbitflowSpacing, orbitflowTypography } from "@/theme/tokens";

export const metadata: Metadata = {
  title: "Pricing — OrbitFlow",
  description:
    "Preview OrbitFlow plan options and compare features. Prices and limits await team confirmation.",
};

const COMPARISON_ROWS = [
  {
    capability: "Workspace Limit",
    free: "1 workspace",
    pro: "Unlimited",
    enterprise: "Unlimited",
    proHighlight: false,
  },
  {
    capability: "Client Portal",
    free: "—",
    pro: "Included",
    enterprise: "Included + Custom domain",
    proHighlight: true,
  },
  {
    capability: "Privacy Comments",
    free: "—",
    pro: "Included",
    enterprise: "Included",
    proHighlight: true,
  },
  {
    capability: "Retainer Tracking",
    free: "—",
    pro: "Included",
    enterprise: "Included + Alerts",
    proHighlight: true,
  },
  {
    capability: "Audit Logs",
    free: "—",
    pro: "30-day retention",
    enterprise: "Dedicated audit logs",
    proHighlight: false,
  },
] as const;

export default function PricingPage() {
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
            aria-labelledby="pricing-title"
            style={{
              paddingTop: orbitflowSpacing.gutterMd,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              textAlign: "center",
              gap: orbitflowSpacing.gutterSm,
            }}
          >
            <h1
              id="pricing-title"
              style={{
                fontSize: orbitflowTypography.scale.kpiLg.fontSize,
                fontWeight: orbitflowTypography.scale.kpiLg.fontWeight,
                lineHeight: orbitflowTypography.scale.kpiLg.lineHeight,
                letterSpacing: orbitflowTypography.scale.kpiLg.letterSpacing,
                color: "var(--of-on-surface)",
              }}
            >
              Simple, transparent pricing
            </h1>
            <p
              style={{
                maxWidth: 560,
                fontSize: orbitflowTypography.scale.bodyMd.fontSize,
                lineHeight: orbitflowTypography.scale.bodyMd.lineHeight,
                color: "var(--of-on-surface-secondary)",
              }}
            >
              Start free and upgrade as your teams and client portals grow.
            </p>
            <p
              role="note"
              style={{
                maxWidth: 640,
                fontSize: orbitflowTypography.scale.labelSm.fontSize,
                lineHeight: orbitflowTypography.scale.bodyMd.lineHeight,
                color: "var(--of-on-surface-muted)",
              }}
            >
              Illustrative plan preview: prices, limits, and plan-specific
              features need team confirmation.
            </p>
          </section>

          <PricingPlans />

          <section
            aria-label="Feature Comparison"
            style={{
              display: "flex",
              flexDirection: "column",
              gap: orbitflowSpacing.gutterMd,
            }}
          >
            <h2
              style={{
                fontSize: orbitflowTypography.scale.titleMd.fontSize,
                fontWeight: orbitflowTypography.scale.titleMd.fontWeight,
                color: "var(--of-on-surface)",
              }}
            >
              Feature Comparison
            </h2>

            <AppCard padding="md" style={{ padding: 0, overflowX: "auto" }}>
              <table
                style={{
                  width: "100%",
                  textAlign: "left",
                  borderCollapse: "collapse",
                }}
              >
                <thead>
                  <tr
                    style={{
                      borderBottom: "1px solid var(--of-border)",
                      backgroundColor: "var(--of-surface)",
                    }}
                  >
                    <th
                      scope="col"
                      style={{
                        padding: "10px 24px",
                        fontSize: orbitflowTypography.scale.labelSm.fontSize,
                        fontWeight:
                          orbitflowTypography.scale.labelSm.fontWeight,
                        color: "var(--of-on-surface-muted)",
                      }}
                    >
                      Capability
                    </th>
                    <th
                      scope="col"
                      style={{
                        padding: "10px 16px",
                        fontSize: orbitflowTypography.scale.labelSm.fontSize,
                        fontWeight:
                          orbitflowTypography.scale.labelSm.fontWeight,
                        color: "var(--of-on-surface-muted)",
                      }}
                    >
                      Free
                    </th>
                    <th
                      scope="col"
                      style={{
                        padding: "10px 16px",
                        fontSize: orbitflowTypography.scale.labelSm.fontSize,
                        fontWeight:
                          orbitflowTypography.scale.labelSm.fontWeight,
                        color: "var(--of-primary)",
                      }}
                    >
                      Pro
                    </th>
                    <th
                      scope="col"
                      style={{
                        padding: "10px 24px",
                        fontSize: orbitflowTypography.scale.labelSm.fontSize,
                        fontWeight:
                          orbitflowTypography.scale.labelSm.fontWeight,
                        color: "var(--of-on-surface-muted)",
                      }}
                    >
                      Enterprise
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {COMPARISON_ROWS.map((row, idx) => (
                    <tr
                      key={row.capability}
                      style={{
                        borderTop:
                          idx === 0
                            ? "none"
                            : "1px solid var(--of-border-subtle)",
                      }}
                    >
                      <td
                        style={{
                          padding: "12px 24px",
                          fontSize:
                            orbitflowTypography.scale.bodyMdMedium.fontSize,
                          fontWeight:
                            orbitflowTypography.scale.bodyMdMedium.fontWeight,
                          color: "var(--of-on-surface)",
                        }}
                      >
                        {row.capability}
                      </td>
                      <td
                        style={{
                          padding: "12px 16px",
                          fontSize: orbitflowTypography.scale.bodyMd.fontSize,
                          color: "var(--of-on-surface-muted)",
                        }}
                      >
                        {row.free}
                      </td>
                      <td
                        style={{
                          padding: "12px 16px",
                          fontSize:
                            orbitflowTypography.scale.bodyMdMedium.fontSize,
                          fontWeight:
                            orbitflowTypography.scale.bodyMdMedium.fontWeight,
                          color: row.proHighlight
                            ? "var(--of-client-fg)"
                            : "var(--of-on-surface)",
                        }}
                      >
                        {row.pro}
                      </td>
                      <td
                        style={{
                          padding: "12px 24px",
                          fontSize: orbitflowTypography.scale.bodyMd.fontSize,
                          color: "var(--of-on-surface-secondary)",
                        }}
                      >
                        {row.enterprise}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </AppCard>
          </section>
        </SectionContainer>
      </main>

      <PublicFooter />
    </div>
  );
}
