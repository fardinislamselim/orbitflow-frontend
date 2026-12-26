import Link from "next/link";
import { SectionContainer } from "@/components/ui/section-container";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import {
  orbitflowRadius,
  orbitflowSpacing,
  orbitflowTypography,
} from "@/theme/tokens";
import {
  PublicNavbarLink,
  PublicNavbarMobile,
} from "./public-navbar-mobile.client";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Features", href: "/features" },
  { label: "Pricing", href: "/pricing" },
  { label: "About", href: "/about" },
  { label: "Privacy", href: "/privacy" },
] as const;

export function PublicNavbar() {
  return (
    <header
      style={{
        position: "sticky",
        top: 0,
        zIndex: 20,
        height: 60,
        backgroundColor: "var(--of-surface-card)",
        borderBottom: "1px solid var(--of-border)",
        display: "flex",
        alignItems: "center",
      }}
    >
      <SectionContainer
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: orbitflowSpacing.gutterMd,
        }}
      >
        <Link
          href="/"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: orbitflowSpacing.gutterSm,
            borderRadius: orbitflowRadius.sm,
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
          <span
            style={{
              fontSize: orbitflowTypography.scale.titleMd.fontSize,
              fontWeight: orbitflowTypography.scale.titleMd.fontWeight,
              lineHeight: orbitflowTypography.scale.titleMd.lineHeight,
              letterSpacing: orbitflowTypography.scale.titleMd.letterSpacing,
              color: "var(--of-on-surface)",
            }}
          >
            OrbitFlow
          </span>
        </Link>

        <nav
          aria-label="Primary"
          className="of-nav-desktop"
          style={{
            alignItems: "center",
            gap: orbitflowSpacing.gutterLg,
          }}
        >
          {NAV_LINKS.map((item) => (
            <PublicNavbarLink key={item.href} {...item} />
          ))}
        </nav>

        <div
          className="of-nav-desktop"
          style={{
            alignItems: "center",
            gap: orbitflowSpacing.gutterSm,
          }}
        >
          <ThemeToggle />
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
        </div>

        <PublicNavbarMobile links={NAV_LINKS} />
      </SectionContainer>
    </header>
  );
}
