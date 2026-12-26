import Link from "next/link";
import { AppCard } from "@/components/ui";
import { orbitflowSpacing, orbitflowTypography } from "@/theme/tokens";

export function ContactPageContent() {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: orbitflowSpacing.gutterLg,
      }}
    >
      <header>
        <h1
          style={{
            color: "var(--of-on-surface)",
            fontSize: orbitflowTypography.scale.kpiLg.fontSize,
            lineHeight: orbitflowTypography.scale.kpiLg.lineHeight,
            marginBottom: orbitflowSpacing.gutterSm,
          }}
        >
          Contact and support
        </h1>
        <p
          style={{
            color: "var(--of-on-surface-secondary)",
            fontSize: orbitflowTypography.scale.bodyMd.fontSize,
            lineHeight: orbitflowTypography.scale.bodyMd.lineHeight,
          }}
        >
          We are preparing a verified support channel. Contact details will
          appear here once the team confirms them.
        </p>
      </header>
      <AppCard padding="lg">
        <h2
          style={{
            color: "var(--of-on-surface)",
            fontSize: orbitflowTypography.scale.titleMd.fontSize,
            fontWeight: orbitflowTypography.scale.titleMd.fontWeight,
            marginBottom: orbitflowSpacing.gutterSm,
          }}
        >
          Explore the product meanwhile
        </h2>
        <p
          style={{
            color: "var(--of-on-surface-secondary)",
            fontSize: orbitflowTypography.scale.bodyMd.fontSize,
            lineHeight: orbitflowTypography.scale.bodyMd.lineHeight,
          }}
        >
          Visit the <Link href="/features">features page</Link>, read the{" "}
          <Link href="/#faq">FAQ</Link>, or{" "}
          <Link href="/register">get started</Link>.
        </p>
      </AppCard>
    </div>
  );
}
