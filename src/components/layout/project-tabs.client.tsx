"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { orbitflowRadius, orbitflowSpacing, orbitflowTypography } from "@/theme/tokens";

interface ProjectTabsProps {
  basePath: string;
  deliverablesCount?: number;
}

export function ProjectTabs({
  basePath,
  deliverablesCount,
}: ProjectTabsProps) {
  const pathname = usePathname();

  const tabs = [
    { label: "Overview", href: basePath, exact: true },
    { label: "Board", href: `${basePath}/board`, exact: false },
    { label: "Timeline", href: `${basePath}/timeline`, exact: false },
    {
      label: "Deliverables",
      href: `${basePath}/deliverables`,
      exact: false,
      count: deliverablesCount,
    },
    { label: "Members", href: `${basePath}/members`, exact: false },
  ] as const;

  return (
    <nav
      aria-label="Project Sections"
      style={{
        borderBottom: "1px solid var(--of-border)",
        display: "flex",
        alignItems: "center",
        gap: orbitflowSpacing.gutterLg,
        overflowX: "auto",
      }}
    >
      {tabs.map((tab) => {
        const isActive = tab.exact
          ? pathname === tab.href
          : pathname.startsWith(tab.href);

        return (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={isActive ? "page" : undefined}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: orbitflowSpacing.gutterSm,
              paddingBottom: orbitflowSpacing.gutterSm,
              borderBottom: isActive
                ? "2px solid var(--of-primary)"
                : "2px solid transparent",
              color: isActive
                ? "var(--of-primary)"
                : "var(--of-on-surface-secondary)",
              fontSize: orbitflowTypography.scale.bodyMdMedium.fontSize,
              fontWeight: orbitflowTypography.scale.bodyMdMedium.fontWeight,
              whiteSpace: "nowrap",
            }}
          >
            <span>{tab.label}</span>
            {"count" in tab && typeof tab.count === "number" ? (
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  minWidth: 20,
                  height: 20,
                  paddingInline: 6,
                  borderRadius: orbitflowRadius.sm,
                  backgroundColor: "var(--of-border-subtle)",
                  color: "var(--of-on-surface-secondary)",
                  fontSize: orbitflowTypography.scale.labelSm.fontSize,
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                {tab.count}
              </span>
            ) : null}
          </Link>
        );
      })}
    </nav>
  );
}
