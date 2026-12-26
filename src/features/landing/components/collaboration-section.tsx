import { AppCard } from "@/components/ui";
import { orbitflowSpacing, orbitflowTypography } from "@/theme/tokens";

export function CollaborationSection() {
  return (
    <section id="collaboration" aria-labelledby="collaboration-title">
      <div
        style={{
          textAlign: "center",
          marginBottom: orbitflowSpacing.gutterLg,
        }}
      >
        <h2
          id="collaboration-title"
          style={{
            fontSize: orbitflowTypography.scale.headlineLg.fontSize,
            fontWeight: orbitflowTypography.scale.headlineLg.fontWeight,
            color: "var(--of-on-surface)",
            marginBottom: orbitflowSpacing.gutterSm,
          }}
        >
          Collaboration and notifications in one place
        </h2>
        <p
          style={{
            fontSize: orbitflowTypography.scale.bodyMd.fontSize,
            lineHeight: orbitflowTypography.scale.bodyMd.lineHeight,
            color: "var(--of-on-surface-secondary)",
          }}
        >
          Keep conversations and updates close to the work they concern.
        </p>
      </div>

      <div className="of-grid-2">
        <AppCard padding="lg">
          <h3
            style={{
              fontSize: orbitflowTypography.scale.titleMd.fontSize,
              fontWeight: orbitflowTypography.scale.titleMd.fontWeight,
              color: "var(--of-on-surface)",
              marginBottom: orbitflowSpacing.gutterSm,
            }}
          >
            Updates when connected
          </h3>
          <p
            style={{
              fontSize: orbitflowTypography.scale.bodyMd.fontSize,
              lineHeight: orbitflowTypography.scale.bodyMd.lineHeight,
              color: "var(--of-on-surface-secondary)",
            }}
          >
            Task, comment, and deliverable events can refresh team views through
            the connected workspace.
          </p>
        </AppCard>

        <AppCard padding="lg">
          <h3
            style={{
              fontSize: orbitflowTypography.scale.titleMd.fontSize,
              fontWeight: orbitflowTypography.scale.titleMd.fontWeight,
              color: "var(--of-on-surface)",
              marginBottom: orbitflowSpacing.gutterSm,
            }}
          >
            Notifications to review
          </h3>
          <p
            style={{
              fontSize: orbitflowTypography.scale.bodyMd.fontSize,
              lineHeight: orbitflowTypography.scale.bodyMd.lineHeight,
              color: "var(--of-on-surface-secondary)",
            }}
          >
            Find recent notifications in one center, then mark them read as you
            catch up.
          </p>
        </AppCard>
      </div>
    </section>
  );
}
