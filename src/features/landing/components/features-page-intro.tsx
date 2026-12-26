import Link from "next/link";
import { orbitflowSpacing, orbitflowTypography } from "@/theme/tokens";

export function FeaturesPageIntro() {
  return (
    <section aria-labelledby="features-page-title">
      <p
        style={{
          color: "var(--of-primary)",
          fontSize: orbitflowTypography.scale.labelSm.fontSize,
          fontWeight: orbitflowTypography.scale.labelSm.fontWeight,
          marginBottom: orbitflowSpacing.gutterSm,
        }}
      >
        ORBITFLOW FEATURES
      </p>
      <h1
        id="features-page-title"
        style={{
          color: "var(--of-on-surface)",
          fontSize: orbitflowTypography.scale.kpiLg.fontSize,
          lineHeight: orbitflowTypography.scale.kpiLg.lineHeight,
          marginBottom: orbitflowSpacing.gutterSm,
        }}
      >
        Plan work, share progress, review deliverables.
      </h1>
      <p
        style={{
          color: "var(--of-on-surface-secondary)",
          fontSize: orbitflowTypography.scale.bodyMd.fontSize,
          lineHeight: orbitflowTypography.scale.bodyMd.lineHeight,
          maxWidth: 680,
        }}
      >
        Explore the tools for internal teams and the dedicated review flow for
        clients. Ready to try them? <Link href="/register">Get started</Link>.
      </p>
    </section>
  );
}
