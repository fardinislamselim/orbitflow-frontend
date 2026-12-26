"use client";

import {
  DashboardOutlined,
  LogoutOutlined,
  MenuOutlined,
  SettingOutlined,
} from "@ant-design/icons";
import { Button, Drawer, Skeleton, Space } from "antd";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { UserAvatar } from "@/components/ui";
import { AppButton } from "@/components/ui/app-button";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { getDefaultHomeForRole } from "@/constants/routes";
import { useLogoutMutation, useMe } from "@/features/auth/hooks/use-auth";
import {
  resetNotificationsUi,
  resetTasksUi,
  resetUiState,
  useAppDispatch,
} from "@/store";
import {
  orbitflowRadius,
  orbitflowSpacing,
  orbitflowTypography,
} from "@/theme/tokens";

export interface NavLinkItem {
  label: string;
  href: string;
}

interface PublicNavbarLinkProps extends NavLinkItem {
  mobile?: boolean;
  onClick?: () => void;
}

export function PublicNavbarLink({
  label,
  href,
  mobile = false,
  onClick,
}: PublicNavbarLinkProps) {
  const pathname = usePathname();
  const isActive = pathname === href;

  return (
    <Link
      href={href}
      onClick={onClick}
      aria-current={isActive ? "page" : undefined}
      style={{
        display: mobile ? "block" : "inline-flex",
        alignItems: "center",
        padding: mobile ? "8px 10px" : "6px 10px",
        borderRadius: orbitflowRadius.sm,
        fontSize: orbitflowTypography.scale.bodyMdMedium.fontSize,
        fontWeight: orbitflowTypography.scale.bodyMdMedium.fontWeight,
        lineHeight: orbitflowTypography.scale.bodyMdMedium.lineHeight,
        color: isActive
          ? "var(--of-on-primary)"
          : mobile
            ? "var(--of-on-surface)"
            : "var(--of-on-surface-secondary)",
        backgroundColor: isActive ? "var(--of-primary)" : "transparent",
      }}
    >
      {label}
    </Link>
  );
}

interface PublicNavbarMobileProps {
  links: readonly NavLinkItem[];
}

export function PublicNavbarMobile({ links }: PublicNavbarMobileProps) {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [open, setOpen] = useState(false);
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
    setOpen(false);
    router.refresh();
  };

  return (
    <div
      className="of-nav-mobile-trigger"
      style={{
        alignItems: "center",
        gap: orbitflowSpacing.gutterXs,
      }}
    >
      <ThemeToggle />
      <Button
        type="text"
        aria-label="Open navigation menu"
        icon={<MenuOutlined />}
        onClick={() => setOpen(true)}
        style={{ color: "var(--of-on-surface)" }}
      />
      <Drawer
        title="OrbitFlow"
        placement="right"
        open={open}
        onClose={() => setOpen(false)}
        styles={{
          body: {
            backgroundColor: "var(--of-surface-card)",
          },
          header: {
            backgroundColor: "var(--of-surface-card)",
            borderBottom: "1px solid var(--of-border)",
          },
        }}
      >
        <Space
          orientation="vertical"
          size={orbitflowSpacing.gutterMd}
          style={{ width: "100%" }}
        >
          {links.map((item) => (
            <PublicNavbarLink
              key={item.href}
              {...item}
              mobile
              onClick={() => setOpen(false)}
            />
          ))}
          <div
            style={{
              paddingTop: orbitflowSpacing.gutterMd,
              borderTop: "1px solid var(--of-border)",
              display: "flex",
              flexDirection: "column",
              gap: orbitflowSpacing.gutterSm,
            }}
          >
            {isCheckingSession ? (
              <Skeleton.Button active block style={{ height: 36 }} />
            ) : user ? (
              <>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: orbitflowSpacing.gutterSm,
                    padding: orbitflowSpacing.gutterSm,
                    borderRadius: orbitflowRadius.md,
                    backgroundColor: "var(--of-surface)",
                    border: "1px solid var(--of-border)",
                  }}
                >
                  <UserAvatar
                    src={user.avatar ?? user.avatarUrl ?? null}
                    name={user.name ?? user.email}
                    size={32}
                  />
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
                      {user.name ?? "OrbitFlow User"}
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
                      {user.email}
                    </span>
                  </div>
                </div>

                <Link
                  href={getDefaultHomeForRole(user.role)}
                  onClick={() => setOpen(false)}
                >
                  <AppButton
                    variant="primary"
                    icon={<DashboardOutlined />}
                    block
                  >
                    Dashboard
                  </AppButton>
                </Link>
                <Link href="/settings/profile" onClick={() => setOpen(false)}>
                  <AppButton
                    variant="secondary"
                    icon={<SettingOutlined />}
                    block
                  >
                    Settings
                  </AppButton>
                </Link>
                <AppButton
                  variant="ghost"
                  icon={<LogoutOutlined />}
                  loading={logoutMutation.isPending}
                  onClick={() => void handleLogout()}
                  block
                  style={{ color: "var(--of-error-fg)" }}
                >
                  Logout
                </AppButton>
              </>
            ) : (
              <>
                <Link href="/login" onClick={() => setOpen(false)}>
                  <AppButton variant="secondary" block>
                    Log In
                  </AppButton>
                </Link>
                <Link href="/register" onClick={() => setOpen(false)}>
                  <AppButton variant="primary" block>
                    Get Started
                  </AppButton>
                </Link>
              </>
            )}
          </div>
        </Space>
      </Drawer>
    </div>
  );
}
