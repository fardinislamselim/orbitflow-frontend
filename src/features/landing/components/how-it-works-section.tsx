import { AppCard } from "@/components/ui";
import { orbitflowSpacing, orbitflowTypography } from "@/theme/tokens";

const STEPS = [
  {
    number: "01",
    title: "Create your organization",
    description: "Set up your team and its workspaces.",
  },
  {
    number: "02",
    title: "Invite collaborators",
    description: "Bring team members and clients into the right spaces.",
  },
  {
    number: "03",
    title: "Plan projects and tasks",
    description: "Organize work and follow progress on the board.",
  },
  {
    number: "04",
    title: "Share deliverables",
    description: "Send work for client review and capture feedback.",
  },
] as const;

export function HowItWorksSection() {
  return (
    <section aria-labelledby="how-it-works-title">
      <h2
        id="how-it-works-title"
        style={{
          textAlign: "center",
          fontSize: orbitflowTypography.scale.headlineLg.fontSize,
          fontWeight: orbitflowTypography.scale.headlineLg.fontWeight,
          color: "var(--of-on-surface)",
          marginBottom: orbitflowSpacing.gutterLg,
        }}
      >
        How OrbitFlow Works
      </h2>

      <ol className="of-grid-2" style={{ listStyle: "none" }}>
        {STEPS.map((step) => (
          <li key={step.number}>
            <AppCard
              padding="lg"
              style={{
                height: "100%",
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
                  fontWeight: orbitflowTypography.scale.labelMono.fontWeight,
                }}
              >
                STEP {step.number}
              </span>
              <h3
                style={{
                  fontSize: orbitflowTypography.scale.titleMd.fontSize,
                  fontWeight: orbitflowTypography.scale.titleMd.fontWeight,
                  color: "var(--of-on-surface)",
                }}
              >
                {step.title}
              </h3>
              <p
                style={{
                  fontSize: orbitflowTypography.scale.bodyMd.fontSize,
                  lineHeight: orbitflowTypography.scale.bodyMd.lineHeight,
                  color: "var(--of-on-surface-secondary)",
                }}
              >
                {step.description}
              </p>
            </AppCard>
          </li>
        ))}
      </ol>
    </section>
  );
}
