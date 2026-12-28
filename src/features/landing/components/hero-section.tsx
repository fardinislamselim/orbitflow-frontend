import Link from "next/link";
import {
  orbitflowRadius,
  orbitflowSpacing,
  orbitflowTypography,
} from "@/theme/tokens";

const KANBAN_COLUMNS = [
  {
    title: "TO DO",
    count: 2,
    tasks: [
      {
        title: "Add Team Capacity weekly utilization chart",
        priority: "MEDIUM",
        priorityBg: "var(--of-internal-bg)",
        priorityFg: "var(--of-internal-fg)",
        subtasks: "1/2",
        due: "Jan 4",
        initials: "ML",
      },
      {
        title: "Configure Stripe billing portal webhook",
        priority: "HIGH",
        priorityBg: "var(--of-warning-bg)",
        priorityFg: "var(--of-warning-fg)",
        subtasks: "0/3",
        due: "Jan 6",
        initials: "NC",
      },
    ],
  },
  {
    title: "IN PROGRESS",
    count: 2,
    tasks: [
      {
        title: "Build Kanban optimistic locking on drag",
        priority: "URGENT",
        priorityBg: "var(--of-error-bg)",
        priorityFg: "var(--of-error-fg)",
        subtasks: "2/3",
        due: "Today",
        initials: "NC",
      },
      {
        title: "Refine client portal approval emails",
        priority: "MEDIUM",
        priorityBg: "var(--of-internal-bg)",
        priorityFg: "var(--of-internal-fg)",
        subtasks: "3/4",
        due: "Jan 3",
        initials: "ER",
      },
    ],
  },
  {
    title: "CLIENT REVIEW",
    count: 1,
    tasks: [
      {
        title: "Sterling Brand Design System v2.0",
        priority: "CLIENT_VISIBLE",
        priorityBg: "var(--of-client-bg)",
        priorityFg: "var(--of-client-fg)",
        subtasks: "4/4",
        due: "Approved",
        initials: "MS",
      },
    ],
  },
] as const;

const SIDEBAR_ITEMS = [
  { label: "Dashboard", active: false },
  { label: "My Work", active: false },
  { label: "Workspaces", active: false },
  { label: "Projects", active: true },
  { label: "Deliverables", active: false },
  { label: "Client Portal", active: false },
  { label: "Settings", active: false },
] as const;

export function HeroSection() {
  return (
    <section
      aria-labelledby="orbitflow-hero-title"
      className="of-dot-grid"
      style={{
        paddingTop: 40,
        paddingBottom: 24,
        borderRadius: orbitflowRadius.lg,
        border: "1px solid var(--of-border)",
        backgroundColor: "var(--of-surface)",
        paddingInline: orbitflowSpacing.gutterLg,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 32,
      }}
    >
      <div
        style={{
          maxWidth: 740,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          gap: 16,
        }}
      >
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            padding: "4px 12px",
            borderRadius: orbitflowRadius.full,
            border: "1px solid var(--of-border)",
            backgroundColor: "var(--of-surface-card)",
            fontSize: 12,
            fontWeight: 500,
            color: "var(--of-on-surface-secondary)",
          }}
        >
          <span
            style={{
              width: 7,
              height: 7,
              borderRadius: "50%",
              backgroundColor: "var(--of-primary)",
            }}
          />
          <span>Multi-Tenant Agency OS</span>
          <span style={{ color: "var(--of-on-surface-muted)" }}>·</span>
          <span
            style={{
              fontFamily: "var(--font-source-code-pro), monospace",
              color: "var(--of-on-surface-muted)",
            }}
          >
            RLS + Live Sync
          </span>
        </div>

        <h1
          id="orbitflow-hero-title"
          style={{
            fontSize: "clamp(2rem, 4vw, 3rem)",
            fontWeight: 700,
            lineHeight: 1.12,
            letterSpacing: "-0.03em",
            color: "var(--of-on-surface)",
          }}
        >
          Run internal sprints and client portals from one calm workspace.
        </h1>

        <p
          style={{
            maxWidth: 600,
            fontSize: 16,
            lineHeight: "25px",
            color: "var(--of-on-surface-secondary)",
          }}
        >
          Keep engineering tasks, time logs, and internal comments private while
          sharing curated deliverables, approvals, and weekly progress reports
          with clients.
        </p>

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "center",
            gap: 12,
            marginTop: 4,
          }}
        >
          <Link
            href="/register"
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "10px 20px",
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
            href="/pricing"
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "10px 20px",
              borderRadius: orbitflowRadius.sm,
              backgroundColor: "var(--of-surface-card)",
              border: "1px solid var(--of-border)",
              color: "var(--of-on-surface)",
              fontSize: 14,
              fontWeight: 500,
            }}
          >
            View Pricing
          </Link>
        </div>
      </div>

      {/* Layered Product Workspace Preview */}
      <div
        style={{
          width: "100%",
          borderRadius: orbitflowRadius.lg,
          border: "1px solid var(--of-border)",
          backgroundColor: "var(--of-surface-card)",
          overflow: "hidden",
          textAlign: "left",
        }}
      >
        {/* Top Window Chrome */}
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
            padding: "10px 16px",
            borderBottom: "1px solid var(--of-border)",
            backgroundColor: "var(--of-surface)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ display: "flex", gap: 6 }}>
              <span
                style={{
                  width: 9,
                  height: 9,
                  borderRadius: "50%",
                  border: "1px solid var(--of-border)",
                  backgroundColor: "var(--of-surface-card)",
                }}
              />
              <span
                style={{
                  width: 9,
                  height: 9,
                  borderRadius: "50%",
                  border: "1px solid var(--of-border)",
                  backgroundColor: "var(--of-surface-card)",
                }}
              />
              <span
                style={{
                  width: 9,
                  height: 9,
                  borderRadius: "50%",
                  border: "1px solid var(--of-border)",
                  backgroundColor: "var(--of-surface-card)",
                }}
              />
            </div>
            <span
              style={{
                fontSize: 12,
                fontWeight: 500,
                color: "var(--of-on-surface-secondary)",
              }}
            >
              OrbitFlow Studio /{" "}
              <strong style={{ color: "var(--of-on-surface)" }}>
                Platform v2.0
              </strong>
            </span>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                padding: "2px 8px",
                borderRadius: orbitflowRadius.sm,
                backgroundColor: "var(--of-client-bg)",
                color: "var(--of-client-fg)",
                fontSize: 11,
                fontWeight: 600,
              }}
            >
              <span
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: "50%",
                  backgroundColor: "var(--of-client-fg)",
                }}
              />
              Socket.IO Connected
            </span>

            <div style={{ display: "flex" }}>
              {["ER", "NC", "ML", "MS"].map((initials, idx) => (
                <span
                  key={initials}
                  style={{
                    width: 22,
                    height: 22,
                    borderRadius: "50%",
                    border: "1.5px solid var(--of-surface-card)",
                    backgroundColor: "var(--of-internal-bg)",
                    color: "var(--of-internal-fg)",
                    fontSize: 9,
                    fontWeight: 700,
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    marginLeft: idx === 0 ? 0 : -6,
                  }}
                >
                  {initials}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Workspace Shell */}
        <div className="of-hero-shell">
          {/* Compact Sidebar */}
          <aside
            className="of-hero-sidebar"
            style={{
              borderRight: "1px solid var(--of-border)",
              padding: 12,
              backgroundColor: "var(--of-surface)",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              gap: 16,
            }}
          >
            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <span
                style={{
                  fontSize: 10,
                  fontWeight: 600,
                  letterSpacing: "0.06em",
                  color: "var(--of-on-surface-muted)",
                  padding: "4px 8px",
                }}
              >
                WORKSPACE
              </span>
              {SIDEBAR_ITEMS.map((item) => (
                <div
                  key={item.label}
                  style={{
                    padding: "6px 8px",
                    borderRadius: orbitflowRadius.sm,
                    fontSize: 12,
                    fontWeight: item.active ? 600 : 400,
                    backgroundColor: item.active
                      ? "var(--of-internal-bg)"
                      : "transparent",
                    color: item.active
                      ? "var(--of-internal-fg)"
                      : "var(--of-on-surface-secondary)",
                  }}
                >
                  {item.label}
                </div>
              ))}
            </div>

            <div
              style={{
                padding: 8,
                borderRadius: orbitflowRadius.sm,
                border: "1px solid var(--of-border)",
                backgroundColor: "var(--of-surface-card)",
                fontSize: 11,
                color: "var(--of-on-surface-muted)",
              }}
            >
              <div style={{ fontWeight: 600, color: "var(--of-on-surface)" }}>
                PRO Plan
              </div>
              <div>24,800 / 250k AI tokens</div>
            </div>
          </aside>

          {/* Main Board Preview */}
          <div
            style={{
              padding: 16,
              display: "flex",
              flexDirection: "column",
              gap: 14,
            }}
          >
            {/* Sub-header + Real-time Toast */}
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 10,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span
                  style={{
                    fontSize: orbitflowTypography.scale.titleMd.fontSize,
                    fontWeight: 600,
                    color: "var(--of-on-surface)",
                  }}
                >
                  Sprint Board
                </span>
                <span
                  style={{
                    padding: "2px 8px",
                    borderRadius: orbitflowRadius.sm,
                    border: "1px solid var(--of-border)",
                    fontSize: 11,
                    color: "var(--of-on-surface-muted)",
                  }}
                >
                  5 active tasks
                </span>
              </div>

              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  padding: "5px 10px",
                  borderRadius: orbitflowRadius.sm,
                  border: "1px solid var(--of-border)",
                  backgroundColor: "var(--of-surface)",
                  fontSize: 11,
                  color: "var(--of-on-surface-secondary)",
                }}
              >
                <span
                  style={{
                    width: 6,
                    height: 6,
                    borderRadius: "50%",
                    backgroundColor: "var(--of-client-fg)",
                  }}
                />
                <span>
                  <strong style={{ color: "var(--of-on-surface)" }}>
                    Marcus Sterling
                  </strong>{" "}
                  approved Discovery Brief v1
                </span>
              </div>
            </div>

            {/* 3 Kanban Columns */}
            <div className="of-hero-kanban">
              {KANBAN_COLUMNS.map((col) => (
                <div
                  key={col.title}
                  style={{
                    padding: 10,
                    borderRadius: orbitflowRadius.md,
                    border: "1px solid var(--of-border)",
                    backgroundColor: "var(--of-surface)",
                    display: "flex",
                    flexDirection: "column",
                    gap: 8,
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      fontSize: 11,
                      fontWeight: 600,
                      letterSpacing: "0.04em",
                      color: "var(--of-on-surface-muted)",
                    }}
                  >
                    <span>{col.title}</span>
                    <span>{col.count}</span>
                  </div>

                  {col.tasks.map((task) => (
                    <div
                      key={task.title}
                      style={{
                        padding: 10,
                        borderRadius: orbitflowRadius.sm,
                        border: "1px solid var(--of-border)",
                        backgroundColor: "var(--of-surface-card)",
                        display: "flex",
                        flexDirection: "column",
                        gap: 8,
                      }}
                    >
                      <span
                        style={{
                          alignSelf: "flex-start",
                          padding: "2px 6px",
                          borderRadius: 4,
                          backgroundColor: task.priorityBg,
                          color: task.priorityFg,
                          fontSize: 10,
                          fontWeight: 600,
                        }}
                      >
                        {task.priority}
                      </span>
                      <div
                        style={{
                          fontSize: 12,
                          fontWeight: 500,
                          lineHeight: "17px",
                          color: "var(--of-on-surface)",
                        }}
                      >
                        {task.title}
                      </div>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          fontSize: 11,
                          color: "var(--of-on-surface-muted)",
                        }}
                      >
                        <span>
                          Checklist {task.subtasks} · {task.due}
                        </span>
                        <span
                          style={{
                            width: 20,
                            height: 20,
                            borderRadius: "50%",
                            backgroundColor: "var(--of-border-subtle)",
                            color: "var(--of-on-surface-secondary)",
                            fontSize: 9,
                            fontWeight: 700,
                            display: "inline-flex",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          {task.initials}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
