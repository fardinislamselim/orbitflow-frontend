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
            Bring projects, tasks, team collaboration, and client approvals
            together in one organized workspace.
          </p>
        </AppCard>
      </div>
    </section>
  );
}
