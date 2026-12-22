"use client";

import {
  BellOutlined,
  DownOutlined,
  LogoutOutlined,
  MenuOutlined,
  SearchOutlined,
  SettingOutlined,
  UserOutlined,
} from "@ant-design/icons";
import { useQueryClient } from "@tanstack/react-query";
import type { MenuProps } from "antd";
import { Badge, Button, Dropdown, Popover } from "antd";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo } from "react";
import { StatusBadge, ThemeToggle, UserAvatar } from "@/components/ui";
import { clearAuthSession } from "@/features/auth/api/auth.api";
import { useLogoutMutation, useMe } from "@/features/auth/hooks/use-auth";
import {
  useMarkNotificationReadMutation,
  useNotificationsQuery,
} from "@/features/notifications/hooks/use-notifications";
import {
  getStoredOrgId,
  persistActiveOrgId,
} from "@/features/organizations/api/organizations.api";
import { useMyOrganizationsQuery } from "@/features/organizations/hooks/use-organizations";
import { queryKeys } from "@/lib/query/query-keys";
import {
  resetNotificationsUi,
  resetTasksUi,
  resetUiState,
  selectActiveOrgId,
  selectNotificationPopoverOpen,
  selectUnreadNotificationsCount,
  setActiveOrgId,
  setNotificationPopoverOpen,
  setUnreadCount,
  useAppDispatch,
  useAppSelector,
} from "@/store";
import { orbitflowRadius, orbitflowSpacing, orbitflowTypography } from "@/theme/tokens";

interface AppHeaderProps {
  breadcrumbLabel?: string;
  onOpenMobileMenu: () => void;
}

export function AppHeader({
  breadcrumbLabel = "Workspace",
  onOpenMobileMenu,
}: AppHeaderProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const dispatch = useAppDispatch();
  const reduxOrgId = useAppSelector(selectActiveOrgId);

  const meQuery = useMe();
  const orgsQuery = useMyOrganizationsQuery();
  const notificationsQuery = useNotificationsQuery({ limit: 5 });
  const markReadMutation = useMarkNotificationReadMutation();
  const logoutMutation = useLogoutMutation();
  const unreadCount = useAppSelector(selectUnreadNotificationsCount);
  const popoverOpen = useAppSelector(selectNotificationPopoverOpen);

  useEffect(() => {
    const serverUnread = notificationsQuery.data?.meta?.unreadCount;
    if (typeof serverUnread === "number") {
      dispatch(setUnreadCount(serverUnread));
    }
  }, [notificationsQuery.data?.meta?.unreadCount, dispatch]);

  const orgs = orgsQuery.data ?? [];
  const storedOrReduxOrgId = reduxOrgId ?? getStoredOrgId();
  const resolvedOrgId = orgsQuery.isSuccess
    ? (orgs.find((o) => o.id === storedOrReduxOrgId)?.id ??
      orgs[0]?.id ??
      null)
    : (storedOrReduxOrgId ?? null);

  useEffect(() => {
    if (orgsQuery.isSuccess && resolvedOrgId === null) {
      clearAuthSession();
      if (reduxOrgId !== null) {
        dispatch(setActiveOrgId(null));
      }
      return;
    }
    if (resolvedOrgId && resolvedOrgId !== reduxOrgId) {
      persistActiveOrgId(resolvedOrgId);
      dispatch(setActiveOrgId(resolvedOrgId));
    }
  }, [orgsQuery.isSuccess, resolvedOrgId, reduxOrgId, dispatch]);

  const activeOrg = useMemo(
    () => orgs.find((org) => org.id === resolvedOrgId) ?? orgs[0] ?? null,
    [orgs, resolvedOrgId],
  );

  const userDisplayName =
    meQuery.data?.name?.trim() || meQuery.data?.email || "OrbitFlow";
  const userAvatarSrc = meQuery.data?.avatar ?? meQuery.data?.avatarUrl ?? null;

  const handleSelectOrg = (orgId: string) => {
    persistActiveOrgId(orgId);
    dispatch(setActiveOrgId(orgId));
    void queryClient.invalidateQueries({ queryKey: queryKeys.workspaces.all });
    void queryClient.invalidateQueries({ queryKey: queryKeys.projects.all });
    void queryClient.invalidateQueries({ queryKey: queryKeys.tasks.all });
    void queryClient.invalidateQueries({
      queryKey: queryKeys.organizations.details(),
    });
  };

  const handleLogout = async () => {
    await logoutMutation.mutateAsync();
    dispatch(resetUiState());
    dispatch(resetNotificationsUi());
    dispatch(resetTasksUi());
    router.push("/login");
  };

  const orgMenuItems: MenuProps["items"] =
    orgs.length > 0
      ? orgs.map((org) => ({
          key: org.id,
          label: (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: orbitflowSpacing.gutterMd,
              }}
            >
              <span>{org.name}</span>
              {org.role ? <StatusBadge status="INTERNAL" label={org.role} /> : null}
            </div>
          ),
          onClick: () => handleSelectOrg(org.id),
        }))
      : [
          {
            key: "create-org",
            label: <Link href="/settings">Create Organization</Link>,
          },
        ];

  const userMenuItems: MenuProps["items"] = [
    {
      key: "profile",
      icon: <UserOutlined />,
      label: <Link href="/settings/profile">Profile &amp; Security</Link>,
    },
    {
      key: "settings",
      icon: <SettingOutlined />,
      label: <Link href="/settings">Organization Settings</Link>,
    },
    { type: "divider" },
    {
      key: "logout",
      icon: <LogoutOutlined />,
      danger: true,
      label: "Sign Out",
      onClick: () => void handleLogout(),
    },
  ];

  const recentNotifications = notificationsQuery.data?.data ?? [];

  const notificationContent = (
    <div
      style={{
        width: 320,
        display: "flex",
        flexDirection: "column",
        gap: orbitflowSpacing.gutterSm,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <span
          style={{
            fontSize: orbitflowTypography.scale.bodyMdMedium.fontSize,
            fontWeight: orbitflowTypography.scale.bodyMdMedium.fontWeight,
            color: "var(--of-on-surface)",
          }}
        >
          Notifications
        </span>
        <Link
          href="/notifications"
          onClick={() => dispatch(setNotificationPopoverOpen(false))}
          style={{
            fontSize: orbitflowTypography.scale.labelSm.fontSize,
            color: "var(--of-primary)",
          }}
        >
          View all
        </Link>
      </div>
      {recentNotifications.length === 0 ? (
        <div
          style={{
            padding: orbitflowSpacing.gutterSm,
            borderRadius: orbitflowRadius.sm,
            backgroundColor: "var(--of-surface)",
            border: "1px solid var(--of-border)",
            fontSize: orbitflowTypography.scale.bodyMd.fontSize,
            color: "var(--of-on-surface-muted)",
            textAlign: "center",
          }}
        >
          No recent notifications.
        </div>
      ) : (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 6,
            maxHeight: 280,
            overflowY: "auto",
          }}
        >
          {recentNotifications.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                if (!item.isRead) {
                  void markReadMutation.mutateAsync(item.id);
                }
                dispatch(setNotificationPopoverOpen(false));
                router.push("/notifications");
              }}
              style={{
                width: "100%",
                textAlign: "left",
                padding: orbitflowSpacing.gutterSm,
                borderRadius: orbitflowRadius.sm,
                backgroundColor: item.isRead
                  ? "var(--of-surface)"
                  : "var(--of-internal-bg)",
                border: "1px solid var(--of-border)",
                cursor: "pointer",
                display: "flex",
                flexDirection: "column",
                gap: 2,
              }}
            >
              <span
                style={{
                  fontSize: 13,
                  fontWeight: item.isRead ? 500 : 600,
                  color: "var(--of-on-surface)",
                }}
              >
                {item.title}
              </span>
              <span
                style={{
                  fontSize: 12,
                  color: "var(--of-on-surface-muted)",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {item.message}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <header
      style={{
        height: 60,
        flexShrink: 0,
        backgroundColor: "var(--of-surface-card)",
        borderBottom: "1px solid var(--of-border)",
        paddingInline: orbitflowSpacing.gutterLg,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: orbitflowSpacing.gutterMd,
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
        <span className="of-app-mobile-only">
          <Button
            type="text"
            aria-label="Open sidebar navigation"
            icon={<MenuOutlined />}
            onClick={onOpenMobileMenu}
            style={{ color: "var(--of-on-surface)" }}
          />
        </span>

        <Dropdown menu={{ items: orgMenuItems }} trigger={["click"]}>
          <Button
            type="text"
            size="small"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              color: "var(--of-on-surface)",
              fontWeight: 500,
              paddingInline: 8,
            }}
          >
            <span>{activeOrg?.name ?? "Select Organization"}</span>
            <DownOutlined style={{ fontSize: 11 }} />
          </Button>
        </Dropdown>

        <span
          aria-hidden="true"
          style={{ color: "var(--of-on-surface-muted)" }}
        >
          /
        </span>
        <span
          style={{
            fontSize: orbitflowTypography.scale.bodyMdMedium.fontSize,
            fontWeight: orbitflowTypography.scale.bodyMdMedium.fontWeight,
            color: "var(--of-on-surface-secondary)",
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {breadcrumbLabel}
        </span>
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: orbitflowSpacing.gutterSm,
          flexShrink: 0,
        }}
      >
        <button
          type="button"
          className="of-search-trigger"
          aria-label="Search tasks and projects"
          style={{
            width: 240,
            height: 36,
            paddingInline: 10,
            borderRadius: orbitflowRadius.md,
            backgroundColor: "var(--of-surface)",
            border: "1px solid var(--of-border)",
            alignItems: "center",
            justifyContent: "space-between",
            gap: orbitflowSpacing.gutterSm,
            color: "var(--of-on-surface-muted)",
            cursor: "pointer",
          }}
        >
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: orbitflowSpacing.gutterXs,
              fontSize: orbitflowTypography.scale.bodyMd.fontSize,
            }}
          >
            <SearchOutlined />
            <span>Search tasks...</span>
          </span>
          <kbd
            style={{
              padding: "1px 6px",
              borderRadius: orbitflowRadius.sm,
              backgroundColor: "var(--of-surface-card)",
              border: "1px solid var(--of-border)",
              fontFamily: "var(--font-source-code-pro), monospace",
              fontSize: 11,
            }}
          >
            ⌘K
          </kbd>
        </button>

        <Popover
          content={notificationContent}
          trigger="click"
          placement="bottomRight"
          open={popoverOpen}
          onOpenChange={(open) => dispatch(setNotificationPopoverOpen(open))}
        >
          <Badge count={unreadCount} size="small" overflowCount={99}>
            <Button
              type="default"
              aria-label="Notifications"
              icon={<BellOutlined />}
              style={{
                borderRadius: orbitflowRadius.sm,
                borderColor: "var(--of-border)",
                backgroundColor: "var(--of-surface-card)",
                color: "var(--of-on-surface-secondary)",
              }}
            />
          </Badge>
        </Popover>

        <ThemeToggle />

        <Dropdown menu={{ items: userMenuItems }} trigger={["click"]}>
          <Button
            type="text"
            aria-label="User menu"
            style={{
              padding: 2,
              height: "auto",
              borderRadius: orbitflowRadius.full,
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <UserAvatar src={userAvatarSrc} name={userDisplayName} size={32} />
          </Button>
        </Dropdown>
      </div>
    </header>
  );
}
