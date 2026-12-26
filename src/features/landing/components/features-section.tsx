import { AppCard } from "@/components/ui";
import {
  orbitflowRadius,
  orbitflowSpacing,
  orbitflowTypography,
} from "@/theme/tokens";

const FEATURE_CARDS = [
  {
    title: "Dual Workspaces",
    description:
      "Keep internal engineering tasks private while sharing curated milestones in a branded client portal.",
    icon: "workspaces" as const,
    tone: "internal" as const,
  },
  {
    title: "Smart Kanban & Gantt",
    description:
      "Switch between sprint boards and dependency timelines without duplicating tasks or status updates.",
    icon: "kanban" as const,
    tone: "internal" as const,
  },
  {
    title: "Client Deliverable Lock",
    description:
      "Freeze approved versions with timestamped sign-offs so scope changes stay structured and auditable.",
    icon: "shield" as const,
    tone: "client" as const,
  },
] as const;

function FeatureIcon({ name }: { name: "workspaces" | "kanban" | "shield" }) {
  if (name === "workspaces") {
    return (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
      >
        <rect
          x="3"
          y="3"
          width="8"
          height="8"
          rx="1.5"
          stroke="currentColor"
          strokeWidth="1.8"
        />
        <rect
          x="13"
          y="3"
          width="8"
          height="8"
          rx="1.5"
          stroke="currentColor"
          strokeWidth="1.8"
        />
        <rect
          x="3"
          y="13"
          width="8"
          height="8"
          rx="1.5"
          stroke="currentColor"
          strokeWidth="1.8"
        />
        <rect
          x="13"
          y="13"
          width="8"
          height="8"
          rx="1.5"
          stroke="currentColor"
          strokeWidth="1.8"
        />
      </svg>
    );
  }
  if (name === "kanban") {
    return (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
      >
        <rect
          x="4"
          y="4"
          width="4"
          height="16"
          rx="1"
          stroke="currentColor"
          strokeWidth="1.8"
        />
        <rect
          x="10"
          y="4"
          width="4"
          height="10"
          rx="1"
          stroke="currentColor"
          strokeWidth="1.8"
        />
        <rect
          x="16"
          y="4"
          width="4"
          height="13"
          rx="1"
          stroke="currentColor"
          strokeWidth="1.8"
        />
      </svg>
    );
  }
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M12 3L4 6.5V12C4 16.7 7.4 20.9 12 22C16.6 20.9 20 16.7 20 12V6.5L12 3Z"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path
        d="M9 12.2L11 14.2L15.2 10"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function FeaturesSection() {
  return (
    <section id="features" aria-label="Core Features" className="of-grid-3">
      {FEATURE_CARDS.map((card) => (
        <AppCard
          key={card.title}
          padding="lg"
          style={{
            display: "flex",
            flexDirection: "column",
            gap: orbitflowSpacing.gutterSm,
          }}
        >
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: orbitflowRadius.sm,
              backgroundColor:
                card.tone === "client"
                  ? "var(--of-client-bg)"
                  : "var(--of-internal-bg)",
              color:
                card.tone === "client"
                  ? "var(--of-client-fg)"
                  : "var(--of-internal-fg)",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <FeatureIcon name={card.icon} />
          </div>
          <h2
            style={{
              fontSize: orbitflowTypography.scale.titleMd.fontSize,
              fontWeight: orbitflowTypography.scale.titleMd.fontWeight,
              lineHeight: orbitflowTypography.scale.titleMd.lineHeight,
              letterSpacing: orbitflowTypography.scale.titleMd.letterSpacing,
              color: "var(--of-on-surface)",
            }}
          >
            {card.title}
          </h2>
          <p
            style={{
              fontSize: orbitflowTypography.scale.bodyMd.fontSize,
              lineHeight: orbitflowTypography.scale.bodyMd.lineHeight,
              color: "var(--of-on-surface-secondary)",
            }}
          >
            {card.description}
          </p>
        </AppCard>
      ))}
    </section>
  );
}
