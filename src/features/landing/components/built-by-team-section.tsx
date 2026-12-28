import {
  orbitflowRadius,
  orbitflowSpacing,
  orbitflowTypography,
} from "@/theme/tokens";

const TEAM_MEMBERS = [
  {
    initials: "FI",
    name: "Fardin Islam",
    role: "Architecture, Auth & AI Systems",
  },
  {
    initials: "AR",
    name: "Arman",
    role: "Public Experience & Navigation UI",
  },
  {
    initials: "MH",
    name: "Mahinur",
    role: "Projects & Workspace Modules",
  },
  {
    initials: "RF",
    name: "Rafi",
    role: "Tasks, Kanban & Time Tracking",
  },
  {
    initials: "SK",
    name: "Sakebul",
    role: "Deliverables & Client Portal",
  },
  {
    initials: "SM",
    name: "Sumaiya",
    role: "Billing, Notifications & QA",
  },
] as const;

export function BuiltByTeamSection() {
  return (
    <section id="team" aria-labelledby="landing-team-title">
      <div
        style={{
          padding: 24,
          borderRadius: orbitflowRadius.lg,
          border: "1px solid var(--of-border)",
          backgroundColor: "var(--of-surface-card)",
          display: "flex",
          flexDirection: "column",
          gap: orbitflowSpacing.gutterMd,
        }}
      >
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
          }}
        >
          <div>
            <span
              style={{
                fontSize: 11,
                fontWeight: 600,
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                color: "var(--of-primary)",
              }}
            >
              Engineering &amp; Craft
            </span>
            <h2
              id="landing-team-title"
              style={{
                fontSize: orbitflowTypography.scale.headlineLg.fontSize,
                fontWeight: orbitflowTypography.scale.headlineLg.fontWeight,
                color: "var(--of-on-surface)",
                marginTop: 4,
              }}
            >
              Built by Team Dev Forge
            </h2>
          </div>

          <span
            style={{
              padding: "4px 10px",
              borderRadius: orbitflowRadius.sm,
              border: "1px solid var(--of-border)",
              backgroundColor: "var(--of-surface)",
              fontFamily: "var(--font-source-code-pro), monospace",
              fontSize: 11,
              color: "var(--of-on-surface-muted)",
            }}
          >
            6-Member Full-Stack Engineering Team
          </span>
        </div>

        <div className="of-grid-3">
          {TEAM_MEMBERS.map((member) => (
            <div
              key={member.name}
              style={{
                padding: 12,
                borderRadius: orbitflowRadius.md,
                border: "1px solid var(--of-border)",
                backgroundColor: "var(--of-surface)",
                display: "flex",
                alignItems: "center",
                gap: 12,
              }}
            >
              <span
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: "50%",
                  backgroundColor: "var(--of-internal-bg)",
                  color: "var(--of-internal-fg)",
                  fontSize: 12,
                  fontWeight: 700,
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                {member.initials}
              </span>
              <div style={{ minWidth: 0 }}>
                <div
                  style={{
                    fontSize: 13,
                    fontWeight: 600,
                    color: "var(--of-on-surface)",
                  }}
                >
                  {member.name}
                </div>
                <div
                  style={{
                    fontSize: 12,
                    color: "var(--of-on-surface-muted)",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {member.role}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
