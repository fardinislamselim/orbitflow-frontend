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
  title: "OrbitFlow — Multi-Tenant Project Management & Client Collaboration",
  description:
    "Separate internal sprints from client-visible deliverables with structured approvals, 6-tier RBAC, and zero context switching.",
};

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

const FEATURE_CARDS = [
  {
    title: "Dual Workspaces",
    description:
      "Keep internal engineering tasks private while sharing curated milestones in a branded client portal.",
    icon: "workspaces" as const,
    tone: "internal" as const,
  },
  {
    title: "Smart Kanban & Gantt",
    description:
      "Switch between sprint boards and dependency timelines without duplicating tasks or status updates.",
    icon: "kanban" as const,
    tone: "internal" as const,
  },
  {
    title: "Client Deliverable Lock",
    description:
      "Freeze approved versions with timestamped sign-offs so scope changes stay structured and auditable.",
    icon: "shield" as const,
    tone: "client" as const,
  },
] as const;

function FeatureIcon({ name }: { name: "workspaces" | "kanban" | "shield" }) {
  if (name === "workspaces") {
    return (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
      >
        <rect
          x="3"
          y="3"
          width="8"
          height="8"
          rx="1.5"
          stroke="currentColor"
          strokeWidth="1.8"
        />
        <rect
          x="13"
          y="3"
          width="8"
          height="8"
          rx="1.5"
          stroke="currentColor"
          strokeWidth="1.8"
        />
        <rect
          x="3"
          y="13"
          width="8"
          height="8"
          rx="1.5"
          stroke="currentColor"
          strokeWidth="1.8"
        />
        <rect
          x="13"
          y="13"
          width="8"
          height="8"
          rx="1.5"
          stroke="currentColor"
          strokeWidth="1.8"
        />
      </svg>
    );
  }
  if (name === "kanban") {
    return (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
      >
        <rect
          x="4"
          y="4"
          width="4"
          height="16"
          rx="1"
          stroke="currentColor"
          strokeWidth="1.8"
        />
        <rect
          x="10"
          y="4"
          width="4"
          height="10"
          rx="1"
          stroke="currentColor"
          strokeWidth="1.8"
        />
        <rect
          x="16"
          y="4"
          width="4"
          height="13"
          rx="1"
          stroke="currentColor"
          strokeWidth="1.8"
        />
      </svg>
    );
  }
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M12 3L4 6.5V12C4 16.7 7.4 20.9 12 22C16.6 20.9 20 16.7 20 12V6.5L12 3Z"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path
        d="M9 12.2L11 14.2L15.2 10"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function HomePage() {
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
          {/* Hero Section */}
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
                      fontWeight:
                        orbitflowTypography.scale.bodyMdMedium.fontWeight,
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
                          fontSize:
                            orbitflowTypography.scale.bodyMdMedium.fontSize,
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
                        alignItems: "center",
                        gap: orbitflowSpacing.gutterSm,
                      }}
                    >
                      {row.badges.map((badge) => (
                        <StatusBadge key={badge} status={badge} />
                      ))}
                      {"meta" in row && row.meta ? (
                        <span
                          style={{
                            fontFamily:
                              "var(--font-source-code-pro), monospace",
                            fontSize:
                              orbitflowTypography.scale.labelMono.fontSize,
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

          {/* Problem vs Solution */}
          <section aria-labelledby="problem-solution-title">
            <h2
              id="problem-solution-title"
              style={{
                textAlign: "center",
                fontSize: orbitflowTypography.scale.headlineLg.fontSize,
                color: "var(--of-on-surface)",
                marginBottom: orbitflowSpacing.gutterLg,
              }}
            >
              Less Chaos. Better Collaboration.
            </h2>

            <div className="of-grid-2">
              <AppCard padding="lg">
                <h3>The Problem</h3>
                <p>
                  Managing projects across disconnected tools creates confusion,
                  delays, and scattered client feedback.
                </p>
              </AppCard>

              <AppCard padding="lg">
                <h3>The OrbitFlow Solution</h3>
                <p>
                  Bring projects, tasks, team collaboration, and client
                  approvals together in one organized workspace.
                </p>
              </AppCard>
            </div>
          </section>

          {/* Features Grid */}
          <section
            id="features"
            aria-label="Core Features"
            className="of-grid-3"
          >
            {FEATURE_CARDS.map((card) => (
              <AppCard
                key={card.title}
                padding="lg"
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: orbitflowSpacing.gutterSm,
                }}
              >
                <div
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: orbitflowRadius.sm,
                    backgroundColor:
                      card.tone === "client"
                        ? "var(--of-client-bg)"
                        : "var(--of-internal-bg)",
                    color:
                      card.tone === "client"
                        ? "var(--of-client-fg)"
                        : "var(--of-internal-fg)",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <FeatureIcon name={card.icon} />
                </div>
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
                  {card.title}
                </h2>
                <p
                  style={{
                    fontSize: orbitflowTypography.scale.bodyMd.fontSize,
                    lineHeight: orbitflowTypography.scale.bodyMd.lineHeight,
                    color: "var(--of-on-surface-secondary)",
                  }}
                >
                  {card.description}
                </p>
              </AppCard>
            ))}
          </section>
          {/* How It Works */}
          <section aria-labelledby="how-it-works-title">
            <h2
              id="how-it-works-title"
              style={{
                textAlign: "center",
                fontSize: orbitflowTypography.scale.headlineLg.fontSize,
                color: "var(--of-on-surface)",
                marginBottom: orbitflowSpacing.gutterLg,
              }}
            >
              How OrbitFlow Works
            </h2>

            <div className="of-grid-2">
              {[
                {
                  step: "01",
                  title: "Create Organization",
                  description: "Set up your organization and workspace.",
                },
                {
                  step: "02",
                  title: "Invite Your Team",
                  description: "Add team members and clients.",
                },
                {
                  step: "03",
                  title: "Manage Projects",
                  description: "Organize tasks and track progress.",
                },
                {
                  step: "04",
                  title: "Get Client Approval",
                  description: "Share deliverables and collect feedback.",
                },
              ].map((item) => (
                <AppCard key={item.step} padding="lg">
                  <span
                    style={{
                      color: "var(--of-primary)",
                      fontWeight: 600,
                    }}
                  >
                    STEP {item.step}
                  </span>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </AppCard>
              ))}
            </div>
          </section>
          {/* Trust & Security Strip */}
          <section id="security" aria-label="Trust and Security">
            <AppCard padding="lg" className="of-grid-2">
              <div
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: orbitflowSpacing.gutterMd,
                }}
              >
                <div
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: orbitflowRadius.sm,
                    backgroundColor: "var(--of-surface)",
                    border: "1px solid var(--of-border)",
                    color: "var(--of-on-surface-secondary)",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                  >
                    <circle
                      cx="9"
                      cy="8"
                      r="3.5"
                      stroke="currentColor"
                      strokeWidth="1.8"
                    />
                    <path
                      d="M3.5 19C3.5 16.2 6 14.5 9 14.5C12 14.5 14.5 16.2 14.5 19"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                    />
                    <circle
                      cx="16.5"
                      cy="9.5"
                      r="2.5"
                      stroke="currentColor"
                      strokeWidth="1.8"
                    />
                    <path
                      d="M16.5 14.5C18.8 14.5 20.5 15.9 20.5 18.2"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>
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
                      flexWrap: "wrap",
                      alignItems: "center",
                      gap: orbitflowSpacing.gutterSm,
                    }}
                  >
                    <h3
                      style={{
                        fontSize: orbitflowTypography.scale.titleMd.fontSize,
                        fontWeight:
                          orbitflowTypography.scale.titleMd.fontWeight,
                        color: "var(--of-on-surface)",
                      }}
                    >
                      6-Tier RBAC
                    </h3>
                    <StatusBadge
                      status="INTERNAL"
                      label="ORG_ADMIN → CLIENT_GUEST"
                    />
                  </div>
                  <p
                    style={{
                      fontSize: orbitflowTypography.scale.bodyMd.fontSize,
                      lineHeight: orbitflowTypography.scale.bodyMd.lineHeight,
                      color: "var(--of-on-surface-secondary)",
                    }}
                  >
                    Granular role permissions enforce strict tenant isolation
                    across every organization, workspace, and file.
                  </p>
                </div>
              </div>

              <div
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: orbitflowSpacing.gutterMd,
                }}
              >
                <div
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: orbitflowRadius.sm,
                    backgroundColor: "var(--of-surface)",
                    border: "1px solid var(--of-border)",
                    color: "var(--of-on-surface-secondary)",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M2.5 12C4.8 7.8 8.2 6 12 6C15.8 6 19.2 7.8 21.5 12C19.2 16.2 15.8 18 12 18C8.2 18 4.8 16.2 2.5 12Z"
                      stroke="currentColor"
                      strokeWidth="1.8"
                    />
                    <circle
                      cx="12"
                      cy="12"
                      r="3"
                      stroke="currentColor"
                      strokeWidth="1.8"
                    />
                  </svg>
                </div>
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
                      flexWrap: "wrap",
                      alignItems: "center",
                      gap: orbitflowSpacing.gutterSm,
                    }}
                  >
                    <h3
                      style={{
                        fontSize: orbitflowTypography.scale.titleMd.fontSize,
                        fontWeight:
                          orbitflowTypography.scale.titleMd.fontWeight,
                        color: "var(--of-on-surface)",
                      }}
                    >
                      Visibility Boundaries
                    </h3>
                    <StatusBadge status="INTERNAL" />
                    <StatusBadge status="CLIENT_VISIBLE" />
                  </div>
                  <p
                    style={{
                      fontSize: orbitflowTypography.scale.bodyMd.fontSize,
                      lineHeight: orbitflowTypography.scale.bodyMd.lineHeight,
                      color: "var(--of-on-surface-secondary)",
                    }}
                  >
                    Every task, comment, and deliverable carries an explicit
                    visibility tag before it ever reaches a client.
                  </p>
                </div>
              </div>
            </AppCard>
          </section>

          {/* Bottom CTA Strip */}
          <section
            aria-label="Get started"
            style={{
              borderTop: "1px solid var(--of-border)",
              paddingTop: orbitflowSpacing.gutterXl,
              paddingBottom: orbitflowSpacing.gutterMd,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              textAlign: "center",
              gap: orbitflowSpacing.gutterMd,
            }}
          >
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: orbitflowSpacing.gutterXs,
              }}
            >
              <h2
                style={{
                  fontSize: orbitflowTypography.scale.headlineLg.fontSize,
                  fontWeight: orbitflowTypography.scale.headlineLg.fontWeight,
                  lineHeight: orbitflowTypography.scale.headlineLg.lineHeight,
                  letterSpacing:
                    orbitflowTypography.scale.headlineLg.letterSpacing,
                  color: "var(--of-on-surface)",
                }}
              >
                Ready to calm client delivery?
              </h2>
              <p
                style={{
                  fontSize: orbitflowTypography.scale.bodyMd.fontSize,
                  color: "var(--of-on-surface-muted)",
                }}
              >
                Set up your organization workspace in under two minutes.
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
              Start Free Workspace
            </Link>
          </section>
        </SectionContainer>
      </main>

      <PublicFooter />
    </div>
  );
}
