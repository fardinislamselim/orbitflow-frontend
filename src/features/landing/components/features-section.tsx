import { AppCard } from "@/components/ui";
import {
  orbitflowRadius,
  orbitflowSpacing,
  orbitflowTypography,
} from "@/theme/tokens";

const FEATURE_CARDS = [
  {
    title: "Workspaces",
    description:
      "Keep internal team work and client-facing work in separate spaces.",
    icon: "workspaces" as const,
    tone: "internal" as const,
  },
  {
    title: "Projects",
    description: "Give each project a clear place for planning and progress.",
    icon: "projects" as const,
    tone: "internal" as const,
  },
  {
    title: "Tasks",
    description:
      "See assigned work and follow task progress on a Kanban board.",
    icon: "kanban" as const,
    tone: "internal" as const,
  },
  {
    title: "Deliverables",
    description: "Track submitted work, versions, and client review feedback.",
    icon: "shield" as const,
    tone: "client" as const,
  },
] as const;

function FeatureIcon({
  name,
}: {
  name: "workspaces" | "projects" | "kanban" | "shield";
}) {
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
  if (name === "projects") {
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
          y="4"
          width="18"
          height="16"
          rx="2"
          stroke="currentColor"
          strokeWidth="1.8"
        />
        <path
          d="M3 9H21M8 13H16M8 16H13"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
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
    <section id="features" aria-labelledby="features-title">
      <h2
        id="features-title"
        style={{
          textAlign: "center",
          fontSize: orbitflowTypography.scale.headlineLg.fontSize,
          fontWeight: orbitflowTypography.scale.headlineLg.fontWeight,
          color: "var(--of-on-surface)",
          marginBottom: orbitflowSpacing.gutterLg,
        }}
      >
        Core Features
      </h2>
      <div className="of-grid-2">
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
            <h3
              style={{
                fontSize: orbitflowTypography.scale.titleMd.fontSize,
                fontWeight: orbitflowTypography.scale.titleMd.fontWeight,
                lineHeight: orbitflowTypography.scale.titleMd.lineHeight,
                letterSpacing: orbitflowTypography.scale.titleMd.letterSpacing,
                color: "var(--of-on-surface)",
              }}
            >
              {card.title}
            </h3>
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
      </div>
    </section>
  );
}
