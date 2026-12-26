import Link from "next/link";
import { AppCard } from "@/components/ui";
import { orbitflowSpacing, orbitflowTypography } from "@/theme/tokens";
import { ContactForm } from "./contact-form.client";

export function ContactPageContent() {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: orbitflowSpacing.gutterXl,
      }}
    >
      <header style={{ maxWidth: 680 }}>
        <p
          style={{
            color: "var(--of-primary)",
            fontSize: orbitflowTypography.scale.labelSm.fontSize,
            fontWeight: orbitflowTypography.scale.labelSm.fontWeight,
            marginBottom: orbitflowSpacing.gutterSm,
          }}
        >
          CONTACT ORBITFLOW
        </p>
        <h1
          style={{
            color: "var(--of-on-surface)",
            fontSize: orbitflowTypography.scale.kpiLg.fontSize,
            lineHeight: orbitflowTypography.scale.kpiLg.lineHeight,
            marginBottom: orbitflowSpacing.gutterSm,
          }}
        >
          Let&apos;s talk about your work.
        </h1>
        <p
          style={{
            color: "var(--of-on-surface-secondary)",
            fontSize: orbitflowTypography.scale.bodyMd.fontSize,
            lineHeight: orbitflowTypography.scale.bodyMd.lineHeight,
          }}
        >
          Questions about the product or your account? Draft a message below. A
          verified support destination is still being confirmed by the team.
        </p>
      </header>

      <div className="of-grid-2" style={{ alignItems: "start" }}>
        <AppCard padding="lg">
          <h2
            style={{
              color: "var(--of-on-surface)",
              fontSize: orbitflowTypography.scale.headlineLg.fontSize,
              fontWeight: orbitflowTypography.scale.headlineLg.fontWeight,
              marginBottom: orbitflowSpacing.gutterXs,
            }}
          >
            Write a message
          </h2>
          <p
            style={{
              color: "var(--of-on-surface-muted)",
              fontSize: orbitflowTypography.scale.bodyMd.fontSize,
              marginBottom: orbitflowSpacing.gutterLg,
            }}
          >
            No message is submitted to a server from this form.
          </p>
          <ContactForm />
        </AppCard>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: orbitflowSpacing.gutterMd,
          }}
        >
          <AppCard padding="lg">
            <h2
              style={{
                color: "var(--of-on-surface)",
                fontSize: orbitflowTypography.scale.titleMd.fontSize,
                fontWeight: orbitflowTypography.scale.titleMd.fontWeight,
                marginBottom: orbitflowSpacing.gutterSm,
              }}
            >
              Find an answer first
            </h2>
            <p
              style={{
                color: "var(--of-on-surface-secondary)",
                fontSize: orbitflowTypography.scale.bodyMd.fontSize,
                lineHeight: orbitflowTypography.scale.bodyMd.lineHeight,
              }}
            >
              Explore <Link href="/features">features</Link>, compare{" "}
              <Link href="/pricing">plans</Link>, or read the{" "}
              <Link href="/#faq">FAQ</Link>.
            </p>
          </AppCard>
          <AppCard padding="lg">
            <h2
              style={{
                color: "var(--of-on-surface)",
                fontSize: orbitflowTypography.scale.titleMd.fontSize,
                fontWeight: orbitflowTypography.scale.titleMd.fontWeight,
                marginBottom: orbitflowSpacing.gutterSm,
              }}
            >
              Support details
            </h2>
            <p
              style={{
                color: "var(--of-on-surface-secondary)",
                fontSize: orbitflowTypography.scale.bodyMd.fontSize,
                lineHeight: orbitflowTypography.scale.bodyMd.lineHeight,
              }}
            >
              The team has not confirmed a public support address or response
              time. Those details will appear here after verification.
            </p>
          </AppCard>
        </div>
      </div>
    </div>
  );
}
