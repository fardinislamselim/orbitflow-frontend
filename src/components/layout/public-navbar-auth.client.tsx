"use client";

import {
  DashboardOutlined,
  DownOutlined,
  LogoutOutlined,
  SettingOutlined,
} from "@ant-design/icons";
import type { MenuProps } from "antd";
import { Button, Dropdown, Skeleton } from "antd";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AppButton, UserAvatar } from "@/components/ui";
import { getDefaultHomeForRole } from "@/constants/routes";
import { useLogoutMutation, useMe } from "@/features/auth/hooks/use-auth";
import {
  resetNotificationsUi,
  resetTasksUi,
  resetUiState,
  useAppDispatch,
} from "@/store";
import { orbitflowRadius, orbitflowSpacing, orbitflowTypography } from "@/theme/tokens";

export function PublicNavbarAuthActions() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const meQuery = useMe(mounted);
  const logoutMutation = useLogoutMutation();
  const user = meQuery.data ?? null;

  const isCheckingSession =
    !mounted || (meQuery.isPending && meQuery.fetchStatus === "fetching");

  const handleLogout = async () => {
    await logoutMutation.mutateAsync();
    dispatch(resetUiState());
    dispatch(resetNotificationsUi());
    dispatch(resetTasksUi());
    router.refresh();
  };

  if (isCheckingSession) {
    return (
      <div
        style={{
          width: 176,
          height: 34,
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "flex-end",
          gap: orbitflowSpacing.gutterSm,
        }}
      >
        <Skeleton.Button active size="small" style={{ width: 92, height: 32 }} />
        <Skeleton.Avatar active size={32} />
      </div>
    );
  }

  if (user) {
    const dashboardHref = getDefaultHomeForRole(user.role);
    const displayName = user.name ?? user.email;
    const avatarSrc = user.avatar ?? user.avatarUrl ?? null;

    const menuItems: MenuProps["items"] = [
      {
        key: "dashboard",
        icon: <DashboardOutlined />,
        label: <Link href={dashboardHref}>Dashboard</Link>,
      },
      {
        key: "settings",
        icon: <SettingOutlined />,
        label: <Link href="/settings/profile">Settings</Link>,
      },
      { type: "divider" },
      {
        key: "logout",
        icon: <LogoutOutlined />,
        danger: true,
        label: "Logout",
        onClick: () => void handleLogout(),
      },
    ];

    return (
      <div
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: orbitflowSpacing.gutterSm,
        }}
      >
        <Link href={dashboardHref}>
          <AppButton variant="primary" size="small">
            Dashboard
          </AppButton>
        </Link>

        <Dropdown menu={{ items: menuItems }} trigger={["click"]}>
          <Button
            type="text"
            aria-label="Account menu"
            style={{
              height: 34,
              paddingInline: 6,
              borderRadius: orbitflowRadius.full,
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              color: "var(--of-on-surface)",
            }}
          >
            <UserAvatar src={avatarSrc} name={displayName} size={28} />
            <span
              style={{
                maxWidth: 120,
                fontSize: orbitflowTypography.scale.bodyMdMedium.fontSize,
                fontWeight: orbitflowTypography.scale.bodyMdMedium.fontWeight,
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {displayName}
            </span>
            <DownOutlined style={{ fontSize: 10, color: "var(--of-on-surface-muted)" }} />
          </Button>
        </Dropdown>
      </div>
    );
  }

  return (
    <>
      <Link
        href="/login"
        style={{
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "6px 14px",
          borderRadius: orbitflowRadius.sm,
          fontSize: orbitflowTypography.scale.bodyMdMedium.fontSize,
          fontWeight: orbitflowTypography.scale.bodyMdMedium.fontWeight,
          color: "var(--of-on-surface-secondary)",
          whiteSpace: "nowrap",
        }}
      >
        Log In
      </Link>
      <Link
        href="/register"
        style={{
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "6px 14px",
          borderRadius: orbitflowRadius.sm,
          backgroundColor: "var(--of-primary)",
          color: "var(--of-on-primary)",
          fontSize: orbitflowTypography.scale.bodyMdMedium.fontSize,
          fontWeight: orbitflowTypography.scale.bodyMdMedium.fontWeight,
          whiteSpace: "nowrap",
        }}
      >
        Get Started
      </Link>
    </>
  );
}
