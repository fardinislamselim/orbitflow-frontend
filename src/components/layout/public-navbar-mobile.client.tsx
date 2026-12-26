"use client";

import { MenuOutlined } from "@ant-design/icons";
import { Button, Drawer, Space } from "antd";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { AppButton } from "@/components/ui/app-button";
import { ThemeToggle } from "@/components/ui/theme-toggle";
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
  const [open, setOpen] = useState(false);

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
          </div>
        </Space>
      </Drawer>
    </div>
  );
}
