import Link from "next/link";
import { StatusBadge } from "@/components/ui";
import {
  orbitflowRadius,
  orbitflowSpacing,
  orbitflowTypography,
} from "@/theme/tokens";

const PREVIEW_ROWS = [
  {
    id: "brand-spec",
    title: "Brand Architecture & Token Specification",
    icon: "approved",
    badges: ["CLIENT_VISIBLE", "APPROVED"] as const,
  },
  {
    id: "checkout-proto",
    title: "Checkout Flow Interactive Prototype v2",
    icon: "review",
    badges: ["CLIENT_VISIBLE", "CHANGES_REQUESTED"] as const,
  },
  {
    id: "sprint-qa",
    title: "Sprint 14 QA & Staging Migration Checklist",
    icon: "internal",
    badges: ["INTERNAL"] as const,
    meta: "Dec 19",
  },
] as const;

export function HeroSection() {
  return (
    <section
      aria-labelledby="orbitflow-hero-title"
      style={{
        paddingTop: orbitflowSpacing.gutterLg,
        paddingBottom: orbitflowSpacing.gutterMd,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        textAlign: "center",
        gap: orbitflowSpacing.gutterLg,
      }}
    >
      <div
        style={{
          maxWidth: 672,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: orbitflowSpacing.gutterSm,
        }}
      >
        <StatusBadge status="INTERNAL" label="MULTI-TENANT WORKSPACE" />

        <h1
          id="orbitflow-hero-title"
          style={{
            marginTop: orbitflowSpacing.gutterXs,
            fontSize: orbitflowTypography.scale.kpiLg.fontSize,
            fontWeight: orbitflowTypography.scale.kpiLg.fontWeight,
            lineHeight: orbitflowTypography.scale.kpiLg.lineHeight,
            letterSpacing: orbitflowTypography.scale.kpiLg.letterSpacing,
            color: "var(--of-on-surface)",
          }}
        >
          Run internal teams and client portals from one calm workspace.
        </h1>

        <p
          style={{
            fontSize: orbitflowTypography.scale.bodyMd.fontSize,
            lineHeight: orbitflowTypography.scale.bodyMd.lineHeight,
            color: "var(--of-on-surface-secondary)",
          }}
        >
          Separate internal sprints from client-visible deliverables with
          structured approvals and zero context switching.
        </p>
      </div>

      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "center",
          gap: orbitflowSpacing.gutterSm,
        }}
      >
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
          Start Free
        </Link>
        <Link
          href="/pricing"
          style={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "8px 16px",
            borderRadius: orbitflowRadius.sm,
            backgroundColor: "var(--of-surface-card)",
            border: "1px solid var(--of-border)",
            color: "var(--of-on-surface)",
            fontSize: orbitflowTypography.scale.bodyMdMedium.fontSize,
            fontWeight: orbitflowTypography.scale.bodyMdMedium.fontWeight,
          }}
        >
          View Pricing
        </Link>
      </div>

      {/* Flat-Elevated Product Preview Frame */}
      <div
        id="workflow"
        style={{
          width: "100%",
          maxWidth: 896,
          marginTop: orbitflowSpacing.gutterSm,
          backgroundColor: "var(--of-surface-card)",
          border: "1px solid var(--of-border)",
          borderRadius: orbitflowRadius.md,
          overflow: "hidden",
          textAlign: "left",
        }}
      >
        <div
          style={{
            minHeight: 44,
            padding: "8px 16px",
            borderBottom: "1px solid var(--of-border)",
            backgroundColor: "var(--of-surface)",
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: orbitflowSpacing.gutterSm,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: orbitflowSpacing.gutterSm,
            }}
          >
            <span
              style={{
                fontSize: orbitflowTypography.scale.bodyMdMedium.fontSize,
                fontWeight: orbitflowTypography.scale.bodyMdMedium.fontWeight,
                color: "var(--of-on-surface)",
              }}
            >
              Dev Forge Studio
            </span>
            <span
              aria-hidden="true"
              style={{ color: "var(--of-on-surface-muted)" }}
            >
              /
            </span>
            <span
              style={{
                fontSize: orbitflowTypography.scale.bodyMd.fontSize,
                color: "var(--of-on-surface-secondary)",
              }}
            >
              Acme Q4 Portal
            </span>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: orbitflowSpacing.gutterXs,
            }}
          >
            <StatusBadge status="INTERNAL" />
            <StatusBadge status="CLIENT_VISIBLE" />
          </div>
        </div>

        <div
          style={{
            padding: orbitflowSpacing.gutterLg,
            display: "flex",
            flexDirection: "column",
            gap: orbitflowSpacing.gutterSm,
          }}
        >
          {PREVIEW_ROWS.map((row) => (
            <div
              key={row.id}
              style={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                justifyContent: "space-between",
                gap: orbitflowSpacing.gutterMd,
                padding: "10px 16px",
                borderRadius: orbitflowRadius.md,
                backgroundColor: "var(--of-surface)",
                border: "1px solid var(--of-border)",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: orbitflowSpacing.gutterSm,
                  minWidth: 0,
                }}
              >
                {row.icon === "approved" ? (
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                    style={{
                      color: "var(--of-client-fg)",
                      flexShrink: 0,
                    }}
                  >
                    <circle
                      cx="12"
                      cy="12"
                      r="9"
                      stroke="currentColor"
                      strokeWidth="1.8"
                    />
                    <path
                      d="M8.5 12.2L10.8 14.5L15.5 9.8"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                ) : row.icon === "review" ? (
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                    style={{
                      color: "var(--of-warning-fg)",
                      flexShrink: 0,
                    }}
                  >
                    <circle
                      cx="12"
                      cy="12"
                      r="9"
                      stroke="currentColor"
                      strokeWidth="1.8"
                    />
                    <path
                      d="M12 7.5V12L15 13.8"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                    />
                  </svg>
                ) : (
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                    style={{ color: "var(--of-primary)", flexShrink: 0 }}
                  >
                    <rect
                      x="5"
                      y="11"
                      width="14"
                      height="9"
                      rx="2"
                      stroke="currentColor"
                      strokeWidth="1.8"
                    />
                    <path
                      d="M8 11V8A4 4 0 0 1 16 8V11"
                      stroke="currentColor"
                      strokeWidth="1.8"
                    />
                  </svg>
                )}
                <span
                  style={{
                    fontSize: orbitflowTypography.scale.bodyMdMedium.fontSize,
                    fontWeight:
                      orbitflowTypography.scale.bodyMdMedium.fontWeight,
                    color: "var(--of-on-surface)",
                  }}
                >
                  {row.title}
                </span>
              </div>

              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "center",
                  gap: orbitflowSpacing.gutterSm,
                  maxWidth: "100%",
                }}
              >
                {row.badges.map((badge) => (
                  <StatusBadge key={badge} status={badge} />
                ))}
                {"meta" in row && row.meta ? (
                  <span
                    style={{
                      fontFamily: "var(--font-source-code-pro), monospace",
                      fontSize: orbitflowTypography.scale.labelMono.fontSize,
                      fontWeight:
                        orbitflowTypography.scale.labelMono.fontWeight,
                      fontVariantNumeric: "tabular-nums",
                      color: "var(--of-on-surface-muted)",
                    }}
                  >
                    {row.meta}
                  </span>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
