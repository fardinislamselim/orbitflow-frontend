import { AppCard } from "@/components/ui";
import { orbitflowSpacing, orbitflowTypography } from "@/theme/tokens";

const AUDIENCES = [
  {
    title: "Agencies",
    description:
      "For teams balancing internal delivery with client communication.",
  },
  {
    title: "Software teams",
    description:
      "For project managers, developers, and reviewers working together.",
  },
  {
    title: "Client stakeholders",
    description: "For people who need a clear view of shared project progress.",
  },
] as const;

export function TrustedBySection() {
  return (
    <section
      id="trusted-by"
      aria-labelledby="trusted-by-title"
      style={{
        display: "flex",
        flexDirection: "column",
        gap: orbitflowSpacing.gutterLg,
      }}
    >
      <div style={{ textAlign: "center" }}>
        <p
          style={{
            fontSize: orbitflowTypography.scale.labelSm.fontSize,
            fontWeight: orbitflowTypography.scale.labelSm.fontWeight,
            color: "var(--of-primary)",
            marginBottom: orbitflowSpacing.gutterSm,
          }}
        >
          WHO IT&apos;S FOR
        </p>
        <h2
          id="trusted-by-title"
          style={{
            fontSize: orbitflowTypography.scale.headlineLg.fontSize,
            fontWeight: orbitflowTypography.scale.headlineLg.fontWeight,
            lineHeight: orbitflowTypography.scale.headlineLg.lineHeight,
            color: "var(--of-on-surface)",
          }}
        >
          Built for teams delivering work together
        </h2>
      </div>

      <div className="of-grid-3">
        {AUDIENCES.map((audience) => (
          <AppCard key={audience.title} padding="lg">
            <h3
              style={{
                fontSize: orbitflowTypography.scale.titleMd.fontSize,
                fontWeight: orbitflowTypography.scale.titleMd.fontWeight,
                color: "var(--of-on-surface)",
                marginBottom: orbitflowSpacing.gutterXs,
              }}
            >
              {audience.title}
            </h3>
            <p
              style={{
                fontSize: orbitflowTypography.scale.bodyMd.fontSize,
                lineHeight: orbitflowTypography.scale.bodyMd.lineHeight,
                color: "var(--of-on-surface-secondary)",
              }}
            >
              {audience.description}
            </p>
          </AppCard>
        ))}
      </div>

      <p
        style={{
          textAlign: "center",
          fontSize: orbitflowTypography.scale.labelSm.fontSize,
          color: "var(--of-on-surface-muted)",
        }}
      >
        Customer logos and endorsements will be added after team verification.
      </p>
    </section>
  );
}
