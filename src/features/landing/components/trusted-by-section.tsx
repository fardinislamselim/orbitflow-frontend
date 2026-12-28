import { orbitflowRadius, orbitflowSpacing } from "@/theme/tokens";

const STACK_ITEMS = [
  "Next.js",
  "Node.js",
  "TypeScript",
  "PostgreSQL + RLS",
  "Prisma",
  "Redis",
  "Socket.io",
  "Stripe",
  "LangGraph",
] as const;

export function TrustedBySection() {
  return (
    <section
      aria-label="Engineering architecture stack"
      style={{
        paddingBlock: orbitflowSpacing.gutterMd,
        borderTop: "1px solid var(--of-border)",
        borderBottom: "1px solid var(--of-border)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 14,
      }}
    >
      <span
        style={{
          fontSize: 11,
          fontWeight: 600,
          letterSpacing: "0.08em",
          textTransform: "uppercase",
          color: "var(--of-on-surface-muted)",
        }}
      >
        Production-grade multi-tenant architecture
      </span>

      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: 8,
        }}
      >
        {STACK_ITEMS.map((item) => (
          <span
            key={item}
            style={{
              padding: "5px 12px",
              borderRadius: orbitflowRadius.sm,
              border: "1px solid var(--of-border)",
              backgroundColor: "var(--of-surface-card)",
              fontFamily: "var(--font-source-code-pro), monospace",
              fontSize: 12,
              fontWeight: 500,
              color: "var(--of-on-surface-secondary)",
            }}
          >
            {item}
          </span>
        ))}
      </div>
    </section>
  );
}
