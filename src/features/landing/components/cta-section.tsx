import Link from "next/link";
import {
  orbitflowRadius,
  orbitflowSpacing,
  orbitflowTypography,
} from "@/theme/tokens";

export function CtaSection() {
  return (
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
            letterSpacing: orbitflowTypography.scale.headlineLg.letterSpacing,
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
  );
}
