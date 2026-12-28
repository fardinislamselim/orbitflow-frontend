import {
  orbitflowRadius,
  orbitflowSpacing,
  orbitflowTypography,
} from "@/theme/tokens";

const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Create Workspace & Invite Team",
    description:
      "Provision an organization, separate internal and client workspaces, and assign granular RBAC roles.",
    previewLabel: "Org: OrbitFlow Studio · 9 active seats",
    previewTag: "INVITE_ACCEPTED",
  },
  {
    step: "02",
    title: "Plan Projects & Track Work",
    description:
      "Decompose briefs into tasks, run sprints on Kanban or Gantt timelines, and log billable hours.",
    previewLabel: "Sprint 14 · 10 tasks · 14.5h logged",
    previewTag: "IN_PROGRESS",
  },
  {
    step: "03",
    title: "Share Approved Reports & Bill Clients",
    description:
      "Review AI-drafted weekly summaries, collect deliverable approvals, and manage Pro billing via Stripe.",
    previewLabel: "Weekly Report #12 · Client Notified",
    previewTag: "SENT",
  },
] as const;

export function HowItWorksSection() {
  return (
    <section id="how-it-works" aria-labelledby="landing-how-title">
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
          Workflow
        </span>
        <h2
          id="landing-how-title"
          style={{
            fontSize: orbitflowTypography.scale.headlineLg.fontSize,
            fontWeight: orbitflowTypography.scale.headlineLg.fontWeight,
            letterSpacing: "-0.02em",
            color: "var(--of-on-surface)",
          }}
        >
          From client brief to signed-off delivery in three steps
        </h2>
      </div>

      <div className="of-grid-3">
        {WORKFLOW_STEPS.map((item) => (
          <div
            key={item.step}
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
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <span
                style={{
                  fontFamily: "var(--font-source-code-pro), monospace",
                  fontSize: 12,
                  fontWeight: 700,
                  color: "var(--of-primary)",
                }}
              >
                STEP {item.step}
              </span>
              <h3
                style={{
                  fontSize: 16,
                  fontWeight: 600,
                  color: "var(--of-on-surface)",
                }}
              >
                {item.title}
              </h3>
              <p
                style={{
                  fontSize: 14,
                  lineHeight: "20px",
                  color: "var(--of-on-surface-secondary)",
                }}
              >
                {item.description}
              </p>
            </div>

            <div
              style={{
                padding: "10px 12px",
                borderRadius: orbitflowRadius.sm,
                border: "1px solid var(--of-border)",
                backgroundColor: "var(--of-surface)",
                display: "flex",
                flexDirection: "column",
                gap: 4,
              }}
            >
              <span
                style={{
                  fontSize: 10,
                  fontWeight: 600,
                  fontFamily: "var(--font-source-code-pro), monospace",
                  color: "var(--of-primary)",
                }}
              >
                {item.previewTag}
              </span>
              <span
                style={{
                  fontSize: 12,
                  color: "var(--of-on-surface-secondary)",
                }}
              >
                {item.previewLabel}
              </span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
