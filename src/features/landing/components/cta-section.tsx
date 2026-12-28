import Link from "next/link";
import { orbitflowRadius, orbitflowTypography } from "@/theme/tokens";

export function CtaSection() {
  return (
    <section
      aria-labelledby="landing-cta-title"
      className="of-dot-grid"
      style={{
        padding: 36,
        borderRadius: orbitflowRadius.lg,
        border: "1px solid var(--of-border)",
        backgroundColor: "var(--of-surface-card)",
        display: "flex",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 20,
      }}
    >
      <div style={{ maxWidth: 560, display: "flex", flexDirection: "column", gap: 8 }}>
        <h2
          id="landing-cta-title"
          style={{
            fontSize: orbitflowTypography.scale.headlineLg.fontSize,
            fontWeight: orbitflowTypography.scale.headlineLg.fontWeight,
            letterSpacing: "-0.02em",
            color: "var(--of-on-surface)",
          }}
        >
          Ready to separate internal sprints from client approvals?
        </h2>
        <p
          style={{
            fontSize: 14,
            lineHeight: "21px",
            color: "var(--of-on-surface-secondary)",
          }}
        >
          Create your organization in seconds with Free tier quotas, or explore
          Pro for full team capacity and weekly AI progress reports.
        </p>
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
        <Link
          href="/register"
          style={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "10px 18px",
            borderRadius: orbitflowRadius.sm,
            backgroundColor: "var(--of-primary)",
            color: "var(--of-on-primary)",
            fontSize: 14,
            fontWeight: 600,
          }}
        >
          Start Free
        </Link>
        <Link
          href="/login"
          style={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "10px 18px",
            borderRadius: orbitflowRadius.sm,
            border: "1px solid var(--of-border)",
            backgroundColor: "var(--of-surface)",
            color: "var(--of-on-surface)",
            fontSize: 14,
            fontWeight: 500,
          }}
        >
          Log In
        </Link>
      </div>
    </section>
  );
}
