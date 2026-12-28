import {
  orbitflowRadius,
  orbitflowSpacing,
  orbitflowTypography,
} from "@/theme/tokens";

export function FeaturesSection() {
  return (
    <section id="features" aria-labelledby="landing-features-title">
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
          Core Capabilities
        </span>
        <h2
          id="landing-features-title"
          style={{
            fontSize: orbitflowTypography.scale.headlineLg.fontSize,
            fontWeight: orbitflowTypography.scale.headlineLg.fontWeight,
            letterSpacing: "-0.02em",
            color: "var(--of-on-surface)",
          }}
        >
          Every workflow engineered for clarity and tenant isolation
        </h2>
        <p
          style={{
            maxWidth: 640,
            fontSize: 15,
            lineHeight: "23px",
            color: "var(--of-on-surface-secondary)",
          }}
        >
          Built around strict organization scoping, explicit approval gates, and
          real-time collaboration—without clutter.
        </p>
      </div>

      <div className="of-bento-grid">
        {/* Card 1: Kanban Boards & Subtasks (span 7) */}
        <article
          className="of-bento-span-7 of-card-hover"
          style={{
            padding: 20,
            borderRadius: orbitflowRadius.lg,
            border: "1px solid var(--of-border)",
            backgroundColor: "var(--of-surface-card)",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            gap: 16,
          }}
        >
          <div>
            <h3
              style={{
                fontSize: 16,
                fontWeight: 600,
                color: "var(--of-on-surface)",
                marginBottom: 6,
              }}
            >
              Kanban Boards, Timelines &amp; Subtasks
            </h3>
            <p
              style={{
                fontSize: 14,
                lineHeight: "20px",
                color: "var(--of-on-surface-secondary)",
              }}
            >
              Drag-and-drop sprint columns with optimistic version locking,
              dependency links, and structured subtask checklists.
            </p>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 10,
              padding: 12,
              borderRadius: orbitflowRadius.md,
              border: "1px solid var(--of-border)",
              backgroundColor: "var(--of-surface)",
            }}
          >
            <div
              style={{
                padding: 10,
                borderRadius: orbitflowRadius.sm,
                border: "1px solid var(--of-border)",
                backgroundColor: "var(--of-surface-card)",
              }}
            >
              <div
                style={{
                  fontSize: 10,
                  fontWeight: 600,
                  color: "var(--of-on-surface-muted)",
                  marginBottom: 6,
                }}
              >
                IN PROGRESS
              </div>
              <div
                style={{
                  fontSize: 12,
                  fontWeight: 600,
                  color: "var(--of-on-surface)",
                  marginBottom: 8,
                }}
              >
                OAuth &amp; Session Guard
              </div>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 4,
                  fontSize: 11,
                  color: "var(--of-on-surface-secondary)",
                }}
              >
                <span>[x] Verify tokenVersion</span>
                <span>[x] Cookie SameSite=None</span>
                <span>[ ] Audit log hook</span>
              </div>
            </div>

            <div
              style={{
                padding: 10,
                borderRadius: orbitflowRadius.sm,
                border: "1px solid var(--of-border)",
                backgroundColor: "var(--of-surface-card)",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
              }}
            >
              <div>
                <div
                  style={{
                    fontSize: 10,
                    fontWeight: 600,
                    color: "var(--of-client-fg)",
                    marginBottom: 6,
                  }}
                >
                  DONE
                </div>
                <div
                  style={{
                    fontSize: 12,
                    fontWeight: 600,
                    color: "var(--of-on-surface)",
                  }}
                >
                  PostgreSQL RLS Policy
                </div>
              </div>
              <div
                style={{
                  fontSize: 11,
                  fontFamily: "var(--font-source-code-pro), monospace",
                  color: "var(--of-on-surface-muted)",
                }}
              >
                v3 · Blocked-by: None
              </div>
            </div>
          </div>
        </article>

        {/* Card 2: Multi-Tenant Workspaces & RBAC (span 5) */}
        <article
          className="of-bento-span-5 of-card-hover"
          style={{
            padding: 20,
            borderRadius: orbitflowRadius.lg,
            border: "1px solid var(--of-border)",
            backgroundColor: "var(--of-surface-card)",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            gap: 16,
          }}
        >
          <div>
            <h3
              style={{
                fontSize: 16,
                fontWeight: 600,
                color: "var(--of-on-surface)",
                marginBottom: 6,
              }}
            >
              Multi-Tenant Workspaces &amp; RBAC
            </h3>
            <p
              style={{
                fontSize: 14,
                lineHeight: "20px",
                color: "var(--of-on-surface-secondary)",
              }}
            >
              PostgreSQL Row Level Security and strict role permissions keep
              every organization and client strictly isolated.
            </p>
          </div>

          <div
            style={{
              padding: 12,
              borderRadius: orbitflowRadius.md,
              border: "1px solid var(--of-border)",
              backgroundColor: "var(--of-surface)",
              display: "flex",
              flexDirection: "column",
              gap: 8,
            }}
          >
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {[
                { label: "OWNER", bg: "var(--of-internal-bg)", fg: "var(--of-internal-fg)" },
                { label: "ORG_ADMIN", bg: "var(--of-internal-bg)", fg: "var(--of-internal-fg)" },
                { label: "PROJECT_MANAGER", bg: "var(--of-warning-bg)", fg: "var(--of-warning-fg)" },
                { label: "TEAM_MEMBER", bg: "var(--of-surface-card)", fg: "var(--of-on-surface-secondary)" },
                { label: "CLIENT_APPROVER", bg: "var(--of-client-bg)", fg: "var(--of-client-fg)" },
              ].map((r) => (
                <span
                  key={r.label}
                  style={{
                    padding: "3px 8px",
                    borderRadius: 4,
                    border: "1px solid var(--of-border)",
                    backgroundColor: r.bg,
                    color: r.fg,
                    fontSize: 10,
                    fontWeight: 600,
                    fontFamily: "var(--font-source-code-pro), monospace",
                  }}
                >
                  {r.label}
                </span>
              ))}
            </div>
            <div
              style={{
                fontSize: 11,
                fontFamily: "var(--font-source-code-pro), monospace",
                color: "var(--of-on-surface-muted)",
              }}
            >
              SET app.current_org_id = &apos;org_2000...&apos;
            </div>
          </div>
        </article>

        {/* Card 3: AI Brief-to-Task Decomposition (span 5) */}
        <article
          className="of-bento-span-5 of-card-hover"
          style={{
            padding: 20,
            borderRadius: orbitflowRadius.lg,
            border: "1px solid var(--of-border)",
            backgroundColor: "var(--of-surface-card)",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            gap: 16,
          }}
        >
          <div>
            <h3
              style={{
                fontSize: 16,
                fontWeight: 600,
                color: "var(--of-on-surface)",
                marginBottom: 6,
              }}
            >
              AI Brief-to-Task Decomposition
            </h3>
            <p
              style={{
                fontSize: 14,
                lineHeight: "20px",
                color: "var(--of-on-surface-secondary)",
              }}
            >
              Turn client briefs into structured draft tasks and subtasks via
              LangGraph—cached in Redis with monthly quota tracking.
            </p>
          </div>

          <div
            style={{
              padding: 12,
              borderRadius: orbitflowRadius.md,
              border: "1px solid var(--of-border)",
              backgroundColor: "var(--of-surface)",
              display: "flex",
              flexDirection: "column",
              gap: 8,
            }}
          >
            <div
              style={{
                padding: "6px 8px",
                borderRadius: orbitflowRadius.sm,
                border: "1px solid var(--of-border)",
                backgroundColor: "var(--of-surface-card)",
                fontSize: 11,
                color: "var(--of-on-surface-muted)",
              }}
            >
              Brief: &quot;Launch billing portal with Stripe webhooks &amp;
              invoices...&quot;
            </div>
            <div
              style={{
                fontSize: 10,
                fontWeight: 600,
                color: "var(--of-primary)",
                letterSpacing: "0.05em",
              }}
            >
              DRAFT TASKS (REVIEW BEFORE COMMIT)
            </div>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 4,
                fontSize: 11,
                color: "var(--of-on-surface)",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  padding: "4px 8px",
                  borderRadius: 4,
                  backgroundColor: "var(--of-surface-card)",
                  border: "1px solid var(--of-border)",
                }}
              >
                <span>1. Stripe Checkout &amp; Webhook</span>
                <span style={{ color: "var(--of-error-fg)", fontWeight: 600 }}>
                  HIGH
                </span>
              </div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  padding: "4px 8px",
                  borderRadius: 4,
                  backgroundColor: "var(--of-surface-card)",
                  border: "1px solid var(--of-border)",
                }}
              >
                <span>2. Invoice History Table UI</span>
                <span style={{ color: "var(--of-internal-fg)", fontWeight: 600 }}>
                  MEDIUM
                </span>
              </div>
            </div>
          </div>
        </article>

        {/* Card 4: Weekly Client Progress Reports (span 7) */}
        <article
          className="of-bento-span-7 of-card-hover"
          style={{
            padding: 20,
            borderRadius: orbitflowRadius.lg,
            border: "1px solid var(--of-border)",
            backgroundColor: "var(--of-surface-card)",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            gap: 16,
          }}
        >
          <div>
            <h3
              style={{
                fontSize: 16,
                fontWeight: 600,
                color: "var(--of-on-surface)",
                marginBottom: 6,
              }}
            >
              Weekly Client Progress Reports
            </h3>
            <p
              style={{
                fontSize: 14,
                lineHeight: "20px",
                color: "var(--of-on-surface-secondary)",
              }}
            >
              Summarize 7 days of client-visible milestones while excluding
              internal notes. Drafts stay private until a PM explicitly approves
              and sends.
            </p>
          </div>

          <div
            style={{
              padding: 12,
              borderRadius: orbitflowRadius.md,
              border: "1px solid var(--of-border)",
              backgroundColor: "var(--of-surface)",
              display: "flex",
              flexDirection: "column",
              gap: 10,
            }}
          >
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                gap: 8,
                fontSize: 11,
                fontWeight: 600,
              }}
            >
              <span
                style={{
                  padding: "3px 8px",
                  borderRadius: 4,
                  backgroundColor: "var(--of-warning-bg)",
                  color: "var(--of-warning-fg)",
                }}
              >
                1. DRAFT (Internal)
              </span>
              <span style={{ color: "var(--of-on-surface-muted)" }}>→</span>
              <span
                style={{
                  padding: "3px 8px",
                  borderRadius: 4,
                  backgroundColor: "var(--of-internal-bg)",
                  color: "var(--of-internal-fg)",
                }}
              >
                2. PM EDIT &amp; APPROVE
              </span>
              <span style={{ color: "var(--of-on-surface-muted)" }}>→</span>
              <span
                style={{
                  padding: "3px 8px",
                  borderRadius: 4,
                  backgroundColor: "var(--of-client-bg)",
                  color: "var(--of-client-fg)",
                }}
              >
                3. SENT TO CLIENT
              </span>
            </div>
            <div
              style={{
                fontSize: 11,
                color: "var(--of-on-surface-secondary)",
              }}
            >
              Internal comments &amp; raw time logs are filtered out at the
              database query layer before generation.
            </div>
          </div>
        </article>

        {/* Card 5: Real-Time Notifications & Time Tracking (span 6) */}
        <article
          className="of-bento-span-6 of-card-hover"
          style={{
            padding: 20,
            borderRadius: orbitflowRadius.lg,
            border: "1px solid var(--of-border)",
            backgroundColor: "var(--of-surface-card)",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            gap: 16,
          }}
        >
          <div>
            <h3
              style={{
                fontSize: 16,
                fontWeight: 600,
                color: "var(--of-on-surface)",
                marginBottom: 6,
              }}
            >
              Real-Time Notifications &amp; Time Tracking
            </h3>
            <p
              style={{
                fontSize: 14,
                lineHeight: "20px",
                color: "var(--of-on-surface-secondary)",
              }}
            >
              Live Socket.IO alerts for mentions, assignments, and approvals,
              paired with billable task timers and team capacity views.
            </p>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr auto",
              alignItems: "center",
              gap: 12,
              padding: 12,
              borderRadius: orbitflowRadius.md,
              border: "1px solid var(--of-border)",
              backgroundColor: "var(--of-surface)",
            }}
          >
            <div style={{ fontSize: 12, color: "var(--of-on-surface)" }}>
              <div style={{ fontWeight: 600 }}>Active Timer · Sprint QA</div>
              <div
                style={{
                  fontSize: 11,
                  color: "var(--of-on-surface-muted)",
                }}
              >
                Billable · Noah Chen
              </div>
            </div>
            <div
              style={{
                padding: "4px 10px",
                borderRadius: orbitflowRadius.sm,
                border: "1px solid var(--of-border)",
                backgroundColor: "var(--of-surface-card)",
                fontFamily: "var(--font-source-code-pro), monospace",
                fontSize: 13,
                fontWeight: 600,
                color: "var(--of-primary)",
              }}
            >
              02:14:38
            </div>
          </div>
        </article>

        {/* Card 6: Deliverables & Client Portal (span 6) */}
        <article
          className="of-bento-span-6 of-card-hover"
          style={{
            padding: 20,
            borderRadius: orbitflowRadius.lg,
            border: "1px solid var(--of-border)",
            backgroundColor: "var(--of-surface-card)",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            gap: 16,
          }}
        >
          <div>
            <h3
              style={{
                fontSize: 16,
                fontWeight: 600,
                color: "var(--of-on-surface)",
                marginBottom: 6,
              }}
            >
              Deliverables &amp; Client Approval Portal
            </h3>
            <p
              style={{
                fontSize: 14,
                lineHeight: "20px",
                color: "var(--of-on-surface-secondary)",
              }}
            >
              Upload versioned deliverables, collect structured client
              sign-offs or change requests, and lock approved milestones.
            </p>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 12,
              padding: 12,
              borderRadius: orbitflowRadius.md,
              border: "1px solid var(--of-border)",
              backgroundColor: "var(--of-surface)",
            }}
          >
            <div>
              <div
                style={{
                  fontSize: 12,
                  fontWeight: 600,
                  color: "var(--of-on-surface)",
                }}
              >
                sterling-design-system-v2.pdf
              </div>
              <div
                style={{ fontSize: 11, color: "var(--of-on-surface-muted)" }}
              >
                Version 2 · Uploaded by Elena Rostova
              </div>
            </div>
            <span
              style={{
                padding: "3px 8px",
                borderRadius: 4,
                backgroundColor: "var(--of-client-bg)",
                color: "var(--of-client-fg)",
                fontSize: 11,
                fontWeight: 600,
              }}
            >
              APPROVED
            </span>
          </div>
        </article>
      </div>
    </section>
  );
}
