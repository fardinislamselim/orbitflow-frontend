import { AppCard } from "@/components/ui";
import { orbitflowSpacing, orbitflowTypography } from "@/theme/tokens";

export function ProblemSolutionSection() {
  return (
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
        <AppCard
          padding="lg"
          style={{
            display: "flex",
            flexDirection: "column",
            gap: orbitflowSpacing.gutterSm,
          }}
        >
          <h3
            style={{
              fontSize: orbitflowTypography.scale.titleMd.fontSize,
              fontWeight: orbitflowTypography.scale.titleMd.fontWeight,
              color: "var(--of-on-surface)",
            }}
          >
            The Problem
          </h3>
          <p
            style={{
              fontSize: orbitflowTypography.scale.bodyMd.fontSize,
              lineHeight: orbitflowTypography.scale.bodyMd.lineHeight,
              color: "var(--of-on-surface-secondary)",
            }}
          >
            Projects, conversations, and client feedback spread across tools
            make progress hard to track.
          </p>
        </AppCard>

        <AppCard
          padding="lg"
          style={{
            display: "flex",
            flexDirection: "column",
            gap: orbitflowSpacing.gutterSm,
          }}
        >
          <h3
            style={{
              fontSize: orbitflowTypography.scale.titleMd.fontSize,
              fontWeight: orbitflowTypography.scale.titleMd.fontWeight,
              color: "var(--of-on-surface)",
            }}
          >
            The OrbitFlow Solution
          </h3>
          <p
            style={{
              fontSize: orbitflowTypography.scale.bodyMd.fontSize,
              lineHeight: orbitflowTypography.scale.bodyMd.lineHeight,
              color: "var(--of-on-surface-secondary)",
            }}
          >
            Bring project work and client reviews into one organized workspace
            with clear visibility for each audience.
          </p>
        </AppCard>
      </div>
    </section>
  );
}
