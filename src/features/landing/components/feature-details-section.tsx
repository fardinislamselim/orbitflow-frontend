import { AppCard } from "@/components/ui";
import { orbitflowSpacing, orbitflowTypography } from "@/theme/tokens";

const DETAILS = [
  {
    number: "01",
    title: "Organize workspaces",
    description: "Give each part of your organization a clear place to work.",
    points: [
      "Keep workspaces within an organization",
      "Bring members into the spaces they need",
      "Move from a workspace into its projects",
    ],
  },
  {
    number: "02",
    title: "Plan projects",
    description: "Follow a project from overview to day-to-day execution.",
    points: [
      "See the project overview and members",
      "Track work on a board or timeline",
      "Keep project deliverables close to the plan",
    ],
  },
  {
    number: "03",
    title: "Move tasks forward",
    description: "Make ownership and progress visible to the team.",
    points: [
      "Assign tasks and set due dates and priorities",
      "Follow status on the Kanban board",
      "Discuss work with internal or client-visible comments",
    ],
  },
  {
    number: "04",
    title: "Review deliverables",
    description: "Give client feedback a structured place in the workflow.",
    points: [
      "Submit and track deliverable versions",
      "Let client approvers review shared work",
      "Record approval or a request for changes",
    ],
  },
] as const;

export function FeatureDetailsSection() {
  return (
    <section aria-labelledby="feature-details-title">
      <div style={{ marginBottom: orbitflowSpacing.gutterLg }}>
        <p
          style={{
            color: "var(--of-primary)",
            fontSize: orbitflowTypography.scale.labelSm.fontSize,
            fontWeight: orbitflowTypography.scale.labelSm.fontWeight,
            marginBottom: orbitflowSpacing.gutterSm,
          }}
        >
          THE DELIVERY FLOW
        </p>
        <h2
          id="feature-details-title"
          style={{
            color: "var(--of-on-surface)",
            fontSize: orbitflowTypography.scale.headlineLg.fontSize,
            fontWeight: orbitflowTypography.scale.headlineLg.fontWeight,
          }}
        >
          From first task to client approval
        </h2>
      </div>
      <div className="of-grid-2">
        {DETAILS.map((detail) => (
          <AppCard
            key={detail.number}
            padding="lg"
            style={{
              display: "flex",
              flexDirection: "column",
              gap: orbitflowSpacing.gutterSm,
            }}
          >
            <span
              aria-hidden="true"
              style={{
                color: "var(--of-primary)",
                fontFamily: "var(--font-source-code-pro), monospace",
                fontSize: orbitflowTypography.scale.labelMono.fontSize,
              }}
            >
              {detail.number}
            </span>
            <h3
              style={{
                color: "var(--of-on-surface)",
                fontSize: orbitflowTypography.scale.titleMd.fontSize,
                fontWeight: orbitflowTypography.scale.titleMd.fontWeight,
              }}
            >
              {detail.title}
            </h3>
            <p
              style={{
                color: "var(--of-on-surface-secondary)",
                fontSize: orbitflowTypography.scale.bodyMd.fontSize,
                lineHeight: orbitflowTypography.scale.bodyMd.lineHeight,
              }}
            >
              {detail.description}
            </p>
            <ul
              style={{
                paddingLeft: orbitflowSpacing.gutterLg,
                color: "var(--of-on-surface-secondary)",
                fontSize: orbitflowTypography.scale.bodyMd.fontSize,
                lineHeight: orbitflowTypography.scale.bodyMd.lineHeight,
              }}
            >
              {detail.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </AppCard>
        ))}
      </div>
    </section>
  );
}
