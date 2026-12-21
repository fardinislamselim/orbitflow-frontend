"use client";

import {
  AppstoreOutlined,
  BellOutlined,
  CheckSquareOutlined,
  DashboardOutlined,
  FolderOutlined,
  InboxOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  MoreOutlined,
  SafetyCertificateOutlined,
  SettingOutlined,
  TeamOutlined,
} from "@ant-design/icons";
import { Drawer, Space, Tooltip } from "antd";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { type ReactNode, useMemo } from "react";
import { StatusBadge } from "@/components/ui";
import { isClientRole } from "@/constants/routes";
import { useMe } from "@/features/auth/hooks/use-auth";
import { useMyOrganizationsQuery } from "@/features/organizations/hooks/use-organizations";
import {
  selectActiveOrgId,
  selectSidebarCollapsed,
  toggleSidebar,
  useAppDispatch,
  useAppSelector,
} from "@/store";
import { orbitflowRadius, orbitflowSpacing, orbitflowTypography } from "@/theme/tokens";

interface NavItem {
  label: string;
  href: string;
  icon: ReactNode;
  superAdminOnly?: boolean;
  internalOnly?: boolean;
}

interface NavGroup {
  title: string;
  items: readonly NavItem[];
}

const NAV_GROUPS: readonly NavGroup[] = [
  {
    title: "Overview",
    items: [
      { label: "Dashboard", href: "/dashboard", icon: <DashboardOutlined />, internalOnly: true },
      { label: "My Work", href: "/my-work", icon: <CheckSquareOutlined />, internalOnly: true },
      {
        label: "Notifications",
        href: "/notifications",
        icon: <BellOutlined />,
      },
    ],
  },
  {
    title: "Work",
    items: [
      { label: "Workspaces", href: "/workspaces", icon: <AppstoreOutlined />, internalOnly: true },
      { label: "Projects", href: "/projects", icon: <FolderOutlined />, internalOnly: true },
      { label: "Deliverables", href: "/deliverables", icon: <InboxOutlined />, internalOnly: true },
    ],
  },
  {
    title: "Portal & Admin",
    items: [
      { label: "Client Portal", href: "/portal", icon: <TeamOutlined /> },
      {
        label: "Admin Console",
        href: "/admin",
        icon: <SafetyCertificateOutlined />,
        superAdminOnly: true,
      },
    ],
  },
  {
    title: "System",
    items: [{ label: "Settings", href: "/settings", icon: <SettingOutlined />, internalOnly: true }],
  },
];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0]?.[0] ?? ""}${parts[1]?.[0] ?? ""}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

function SidebarContent({
  collapsed,
  onNavigate,
}: {
  collapsed: boolean;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const dispatch = useAppDispatch();
  const activeOrgId = useAppSelector(selectActiveOrgId);

  const meQuery = useMe();
  const orgsQuery = useMyOrganizationsQuery();

  const user = meQuery.data;
  const orgs = orgsQuery.data ?? [];
  const activeOrg = useMemo(
    () => orgs.find((o) => o.id === activeOrgId) ?? orgs[0] ?? null,
    [orgs, activeOrgId],
  );

  const effectiveRole = activeOrg?.role ?? user?.role;
  const isSuperAdmin = user?.role === "SUPER_ADMIN";
  const clientOnly = isClientRole(effectiveRole);

  const visibleGroups = useMemo(
    () =>
      NAV_GROUPS.map((group) => ({
        ...group,
        items: group.items.filter((item) => {
          if (item.superAdminOnly && !isSuperAdmin) return false;
          if (item.internalOnly && clientOnly) return false;
          return true;
        }),
      })).filter((group) => group.items.length > 0),
    [isSuperAdmin, clientOnly],
  );

  const displayName = user?.name ?? "OrbitFlow User";
  const displayEmail = user?.email ?? "";
  const initials = getInitials(user?.name ?? user?.email ?? "OF");
  const roleBadgeLabel = activeOrg?.role ?? user?.role ?? "MEMBER";

  return (
    <div
      style={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column" }}>
        {/* Brand / Active Org Header */}
        <div
          style={{
            height: 60,
            paddingInline: orbitflowSpacing.gutterMd,
            borderBottom: "1px solid var(--of-border)",
            display: "flex",
            alignItems: "center",
            justifyContent: collapsed ? "center" : "flex-start",
          }}
        >
          <Link
            href={clientOnly ? "/portal" : isSuperAdmin ? "/admin" : "/dashboard"}
            onClick={onNavigate}
            style={{
              display: "flex",
              alignItems: "center",
              gap: orbitflowSpacing.gutterSm,
              minWidth: 0,
            }}
          >
            <span
              style={{
                width: 28,
                height: 28,
                borderRadius: orbitflowRadius.sm,
                backgroundColor: "var(--of-primary)",
                color: "var(--of-on-primary)",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <circle
                  cx="12"
                  cy="12"
                  r="8"
                  stroke="currentColor"
                  strokeWidth="2"
                />
                <circle cx="12" cy="12" r="3" fill="currentColor" />
              </svg>
            </span>
            {!collapsed ? (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  minWidth: 0,
                }}
              >
                <span
                  style={{
                    fontSize: orbitflowTypography.scale.bodyMdMedium.fontSize,
                    fontWeight:
                      orbitflowTypography.scale.bodyMdMedium.fontWeight,
                    color: "var(--of-on-surface)",
                    lineHeight: "18px",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {activeOrg?.name ?? "OrbitFlow"}
                </span>
                <StatusBadge
                  status={clientOnly ? "CLIENT" : "INTERNAL"}
                  label={roleBadgeLabel}
                  style={{ padding: "0 6px", fontSize: 10, lineHeight: "15px" }}
                />
              </div>
            ) : null}
          </Link>
        </div>

        {/* Grouped Navigation */}
        <nav
          aria-label="Main Navigation"
          style={{
            padding: orbitflowSpacing.gutterSm,
            display: "flex",
            flexDirection: "column",
            gap: orbitflowSpacing.gutterMd,
            marginTop: orbitflowSpacing.gutterXs,
          }}
        >
          {visibleGroups.map((group) => (
            <div
              key={group.title}
              style={{
                display: "flex",
                flexDirection: "column",
                gap: orbitflowSpacing.gutterXs,
              }}
            >
              {!collapsed ? (
                <div
                  style={{
                    paddingInline: orbitflowSpacing.gutterSm,
                    paddingBottom: 2,
                    fontSize: 11,
                    fontWeight: 600,
                    textTransform: "uppercase",
                    letterSpacing: "0.06em",
                    color: "var(--of-on-surface-muted)",
                  }}
                >
                  {group.title}
                </div>
              ) : null}
              {group.items.map((item) => {
                const isActive =
                  pathname === item.href ||
                  pathname.startsWith(`${item.href}/`);

                const linkEl = (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={onNavigate}
                    aria-current={isActive ? "page" : undefined}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: collapsed
                        ? "center"
                        : "space-between",
                      gap: orbitflowSpacing.gutterSm,
                      padding: `${orbitflowSpacing.gutterSm}px`,
                      borderRadius: orbitflowRadius.sm,
                      backgroundColor: isActive
                        ? "var(--of-internal-bg)"
                        : "transparent",
                      color: isActive
                        ? "var(--of-primary)"
                        : "var(--of-on-surface-secondary)",
                      fontSize:
                        orbitflowTypography.scale.bodyMdMedium.fontSize,
                      fontWeight:
                        orbitflowTypography.scale.bodyMdMedium.fontWeight,
                    }}
                  >
                    <span
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: orbitflowSpacing.gutterSm,
                        minWidth: 0,
                      }}
                    >
                      <span style={{ fontSize: 16, flexShrink: 0 }}>
                        {item.icon}
                      </span>
                    {!collapsed && (
                      <span
                        style={{
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                        }}
                      >
                        {item.label}
                      </span>
                    )}
                    </span>
                  </Link>
                );

                return collapsed ? (
                  <Tooltip key={item.href} title={item.label} placement="right">
                    {linkEl}
                  </Tooltip>
                ) : (
                  linkEl
                );
              })}
            </div>
          ))}
        </nav>
      </div>

      {/* Bottom Collapse + User Card */}
      <div
        style={{
          padding: orbitflowSpacing.gutterSm,
          borderTop: "1px solid var(--of-border)",
          display: "flex",
          flexDirection: "column",
          gap: orbitflowSpacing.gutterSm,
        }}
      >
        <button
          type="button"
          onClick={() => dispatch(toggleSidebar())}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          style={{
            width: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: collapsed ? "center" : "flex-start",
            gap: orbitflowSpacing.gutterSm,
            padding: orbitflowSpacing.gutterSm,
            borderRadius: orbitflowRadius.sm,
            border: "none",
            backgroundColor: "transparent",
            cursor: "pointer",
            color: "var(--of-on-surface-muted)",
            fontSize: orbitflowTypography.scale.labelSm.fontSize,
            fontWeight: orbitflowTypography.scale.labelSm.fontWeight,
          }}
        >
          {collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
          {!collapsed ? <span>Collapse sidebar</span> : null}
        </button>

        {!collapsed ? (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: orbitflowSpacing.gutterSm,
              padding: orbitflowSpacing.gutterSm,
              borderRadius: orbitflowRadius.md,
              backgroundColor: "var(--of-surface)",
              border: "1px solid var(--of-border)",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: orbitflowSpacing.gutterSm,
                minWidth: 0,
              }}
            >
              <span
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: orbitflowRadius.full,
                  backgroundColor: "var(--of-internal-bg)",
                  color: "var(--of-internal-fg)",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: orbitflowTypography.scale.labelSm.fontSize,
                  fontWeight: 600,
                  flexShrink: 0,
                }}
              >
                {initials}
              </span>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  minWidth: 0,
                }}
              >
                <span
                  style={{
                    fontSize: orbitflowTypography.scale.bodyMdMedium.fontSize,
                    fontWeight:
                      orbitflowTypography.scale.bodyMdMedium.fontWeight,
                    color: "var(--of-on-surface)",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {displayName}
                </span>
                <span
                  style={{
                    fontSize: orbitflowTypography.scale.labelSm.fontSize,
                    color: "var(--of-on-surface-muted)",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {displayEmail}
                </span>
              </div>
            </div>
            <Link
              href="/settings/profile"
              aria-label="Profile settings"
              style={{ color: "var(--of-on-surface-muted)" }}
            >
              <MoreOutlined />
            </Link>
          </div>
        ) : null}
      </div>
    </div>
  );
}

interface AppSidebarProps {
  mobileOpen: boolean;
  onMobileClose: () => void;
}

export function AppSidebar({ mobileOpen, onMobileClose }: AppSidebarProps) {
  const collapsed = useAppSelector(selectSidebarCollapsed);

  return (
    <>
      <aside
        aria-label="Primary Sidebar"
        className="of-app-sidebar-desktop"
        style={{
          width: collapsed ? 72 : 260,
          flexShrink: 0,
          minHeight: "100vh",
          backgroundColor: "var(--of-surface-card)",
          borderRight: "1px solid var(--of-border)",
          flexDirection: "column",
          transition: "width 180ms cubic-bezier(0.2, 0, 0, 1)",
        }}
      >
        <SidebarContent collapsed={collapsed} />
      </aside>

      <Drawer
        placement="left"
        open={mobileOpen}
        onClose={onMobileClose}
        size={260}
        styles={{
          body: { padding: 0, backgroundColor: "var(--of-surface-card)" },
          header: { display: "none" },
        }}
      >
        <Space
          orientation="vertical"
          size={0}
          style={{ width: "100%", height: "100%" }}
        >
          <SidebarContent collapsed={false} onNavigate={onMobileClose} />
        </Space>
      </Drawer>
    </>
  );
}
