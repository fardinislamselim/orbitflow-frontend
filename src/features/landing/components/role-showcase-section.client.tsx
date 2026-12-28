"use client";

import { useState } from "react";
import {
  orbitflowRadius,
  orbitflowSpacing,
  orbitflowTypography,
} from "@/theme/tokens";

type RoleTabKey = "admin" | "pm" | "member" | "client";

interface RolePreviewItem {
  key: RoleTabKey;
  label: string;
  headline: string;
  bullets: string[];
  previewTitle: string;
  previewBadge: string;
  previewRows: Array<{ label: string; value: string }>;
}

const ROLE_TABS: RolePreviewItem[] = [
  {
    key: "admin",
    label: "Owner / Admin",
    headline: "Full organization governance, billing, and audit visibility.",
    bullets: [
      "Manage workspace creation, member invitations, and hierarchical RBAC roles.",
      "Monitor Stripe Pro subscriptions, active seats, and monthly AI token quotas.",
      "Inspect full organization-wide activity and audit logs in real time.",
    ],
    previewTitle: "Settings · Billing & AI Quota",
    previewBadge: "ORG_ADMIN",
    previewRows: [
      { label: "Active Plan", value: "PRO ($29 / mo)" },
      { label: "Seats Used", value: "7 / 50 active members" },
      { label: "AI Token Quota", value: "24,800 / 250,000 tokens" },
      { label: "RLS Tenant Isolation", value: "Enforced (org_2000...)" },
    ],
  },
  {
    key: "pm",
    label: "Project Manager",
    headline: "Plan sprints, decompose briefs, and control client communication.",
    bullets: [
      "Generate structured draft tasks from client briefs before committing to the board.",
      "Review and edit AI-drafted weekly progress reports prior to client delivery.",
      "Assign project members, resolve timeline dependencies, and track capacity.",
    ],
    previewTitle: "Weekly Report · Explicit Approval",
    previewBadge: "PROJECT_MANAGER",
    previewRows: [
      { label: "Report Status", value: "DRAFT → Ready for Review" },
      { label: "Internal Comments", value: "Excluded (0 leaked)" },
      { label: "Sprint Completion", value: "78% (14 / 18 tasks)" },
      { label: "Client Notification", value: "Queued on Approve & Send" },
    ],
  },
  {
    key: "member",
    label: "Team Member",
    headline: "Focused execution queue with timers, subtasks, and live updates.",
    bullets: [
      "View assigned tasks across projects in My Work with clear due-date indicators.",
      "Track billable and non-billable hours directly inside the task drawer.",
      "Collaborate using internal-only comments and @mentions without client noise.",
    ],
    previewTitle: "My Work · Execution Queue",
    previewBadge: "TEAM_MEMBER",
    previewRows: [
      { label: "Assigned Tasks", value: "4 active · 1 due today" },
      { label: "Active Timer", value: "01:42:10 (Billable)" },
      { label: "Comment Scope", value: "INTERNAL (Team only)" },
      { label: "Assigned Projects", value: "Platform v2.0, Brand Portal" },
    ],
  },
  {
    key: "client",
    label: "Client Portal",
    headline: "Calm, read-safe visibility into approved deliverables and reports.",
    bullets: [
      "Access only client-visible updates, approved weekly reports, and deliverables.",
      "Approve deliverable versions or request structured changes with feedback.",
      "Zero exposure to internal sprint chatter, time-entry logs, or internal tasks.",
    ],
    previewTitle: "Sterling Client Portal",
    previewBadge: "CLIENT_APPROVER",
    previewRows: [
      { label: "Latest Deliverable", value: "Design System v2 (In Review)" },
      { label: "Weekly Report #12", value: "SENT · Dec 26" },
      { label: "Internal Tasks", value: "Hidden (Strict isolation)" },
      { label: "Approval Action", value: "Approve / Request Changes" },
    ],
  },
];

export function RoleShowcaseSection() {
  const [activeKey, setActiveKey] = useState<RoleTabKey>("admin");
  const activeRole =
    ROLE_TABS.find((item) => item.key === activeKey) ?? ROLE_TABS[0];

  return (
    <section id="roles" aria-labelledby="landing-roles-title">
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          gap: 8,
          marginBottom: orbitflowSpacing.gutterLg,
        }}
      >
        <span
          style={{
            fontSize: 11,
            fontWeight: 600,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            color: "var(--of-primary)",
          }}
        >
          Role-Based Experience
        </span>
        <h2
          id="landing-roles-title"
          style={{
            fontSize: orbitflowTypography.scale.headlineLg.fontSize,
            fontWeight: orbitflowTypography.scale.headlineLg.fontWeight,
            letterSpacing: "-0.02em",
            color: "var(--of-on-surface)",
          }}
        >
          Every stakeholder sees exactly what they need
        </h2>
      </div>

      {/* Role Selector Tabs */}
      <div
        role="tablist"
        aria-label="OrbitFlow user roles"
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 8,
          marginBottom: orbitflowSpacing.gutterMd,
        }}
      >
        {ROLE_TABS.map((tab) => {
          const isSelected = tab.key === activeKey;
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setActiveKey(tab.key)}
              style={{
                cursor: "pointer",
                padding: "8px 14px",
                borderRadius: orbitflowRadius.sm,
                border: isSelected
                  ? "1px solid var(--of-primary)"
                  : "1px solid var(--of-border)",
                backgroundColor: isSelected
                  ? "var(--of-internal-bg)"
                  : "var(--of-surface-card)",
                color: isSelected
                  ? "var(--of-internal-fg)"
                  : "var(--of-on-surface-secondary)",
                fontSize: 13,
                fontWeight: isSelected ? 600 : 500,
                transition: "border-color 150ms ease, background-color 150ms ease",
              }}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content Panel */}
      <div
        role="tabpanel"
        className="of-grid-2"
        style={{
          padding: 24,
          borderRadius: orbitflowRadius.lg,
          border: "1px solid var(--of-border)",
          backgroundColor: "var(--of-surface-card)",
          alignItems: "center",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <h3
            style={{
              fontSize: 20,
              fontWeight: 600,
              lineHeight: "28px",
              color: "var(--of-on-surface)",
            }}
          >
            {activeRole.headline}
          </h3>
          <ul
            style={{
              margin: 0,
              paddingLeft: 18,
              display: "flex",
              flexDirection: "column",
              gap: 10,
              fontSize: 14,
              lineHeight: "21px",
              color: "var(--of-on-surface-secondary)",
            }}
          >
            {activeRole.bullets.map((bullet) => (
              <li key={bullet}>{bullet}</li>
            ))}
          </ul>
        </div>

        <div
          style={{
            padding: 16,
            borderRadius: orbitflowRadius.md,
            border: "1px solid var(--of-border)",
            backgroundColor: "var(--of-surface)",
            display: "flex",
            flexDirection: "column",
            gap: 12,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 8,
              paddingBottom: 10,
              borderBottom: "1px solid var(--of-border)",
            }}
          >
            <span
              style={{
                fontSize: 13,
                fontWeight: 600,
                color: "var(--of-on-surface)",
              }}
            >
              {activeRole.previewTitle}
            </span>
            <span
              style={{
                padding: "2px 8px",
                borderRadius: 4,
                backgroundColor: "var(--of-internal-bg)",
                color: "var(--of-internal-fg)",
                fontFamily: "var(--font-source-code-pro), monospace",
                fontSize: 10,
                fontWeight: 600,
              }}
            >
              {activeRole.previewBadge}
            </span>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {activeRole.previewRows.map((row) => (
              <div
                key={row.label}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 12,
                  padding: "8px 10px",
                  borderRadius: orbitflowRadius.sm,
                  border: "1px solid var(--of-border)",
                  backgroundColor: "var(--of-surface-card)",
                  fontSize: 12,
                }}
              >
                <span style={{ color: "var(--of-on-surface-muted)" }}>
                  {row.label}
                </span>
                <span
                  style={{
                    fontWeight: 600,
                    color: "var(--of-on-surface)",
                    textAlign: "right",
                  }}
                >
                  {row.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
