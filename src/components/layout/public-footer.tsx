import Link from "next/link";
import { SectionContainer } from "@/components/ui/section-container";
import {
  orbitflowRadius,
  orbitflowSpacing,
  orbitflowTypography,
} from "@/theme/tokens";

const FOOTER_COLUMNS = [
  {
    heading: "Product",
    links: [
      { label: "Features", href: "/features" },
      { label: "Pricing", href: "/pricing" },
      { label: "Security", href: "/#security" },
      { label: "FAQ", href: "/#faq" },
    ],
  },
  {
    heading: "Company",
    links: [
      { label: "About", href: "/about" },
      { label: "Contact", href: "/contact" },
      { label: "Log In", href: "/login" },
      { label: "Get Started", href: "/register" },
    ],
  },
  {
    heading: "Legal",
    links: [
      { label: "Privacy Policy", href: "/privacy-policy" },
      { label: "Terms", href: "/terms" },
    ],
  },
] as const;

export function PublicFooter() {
  return (
    <footer
      style={{
        borderTop: "1px solid var(--of-border)",
        backgroundColor: "var(--of-surface-card)",
        paddingBlock: orbitflowSpacing.gutterXl,
      }}
    >
      <SectionContainer
        style={{
          display: "flex",
          flexDirection: "column",
          gap: orbitflowSpacing.gutterLg,
        }}
      >
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "space-between",
            gap: orbitflowSpacing.gutterXl,
          }}
        >
          <div
            style={{
              maxWidth: 280,
              display: "flex",
              flexDirection: "column",
              gap: orbitflowSpacing.gutterSm,
            }}
          >
            <Link
              href="/"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: orbitflowSpacing.gutterSm,
              }}
            >
              <span
                style={{
                  width: 24,
                  height: 24,
                  borderRadius: orbitflowRadius.sm,
                  backgroundColor: "var(--of-primary)",
                  color: "var(--of-on-primary)",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <svg
                  width="14"
                  height="14"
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
                  color: "var(--of-on-surface)",
                }}
              >
                OrbitFlow
              </span>
            </Link>
            <p
              style={{
                fontSize: orbitflowTypography.scale.bodyMd.fontSize,
                lineHeight: orbitflowTypography.scale.bodyMd.lineHeight,
                color: "var(--of-on-surface-muted)",
              }}
            >
              Calm multi-tenant project delivery and client portals for modern
              teams.
            </p>
          </div>

          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: orbitflowSpacing.gutterXl,
            }}
          >
            {FOOTER_COLUMNS.map((col) => (
              <div
                key={col.heading}
                style={{
                  minWidth: 110,
                  display: "flex",
                  flexDirection: "column",
                  gap: orbitflowSpacing.gutterSm,
                }}
              >
                <h2
                  style={{
                    fontSize: orbitflowTypography.scale.labelSm.fontSize,
                    fontWeight: orbitflowTypography.scale.labelSm.fontWeight,
                    color: "var(--of-on-surface)",
                  }}
                >
                  {col.heading}
                </h2>
                <ul
                  style={{
                    listStyle: "none",
                    display: "flex",
                    flexDirection: "column",
                    gap: orbitflowSpacing.gutterXs,
                  }}
                >
                  {col.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        style={{
                          fontSize: orbitflowTypography.scale.bodyMd.fontSize,
                          lineHeight:
                            orbitflowTypography.scale.bodyMd.lineHeight,
                          color: "var(--of-on-surface-secondary)",
                        }}
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div
          style={{
            paddingTop: orbitflowSpacing.gutterMd,
            borderTop: "1px solid var(--of-border-subtle)",
            fontSize: orbitflowTypography.scale.labelSm.fontSize,
            color: "var(--of-on-surface-muted)",
          }}
        >
          © 2026 OrbitFlow. All rights reserved.
        </div>
      </SectionContainer>
    </footer>
  );
}
