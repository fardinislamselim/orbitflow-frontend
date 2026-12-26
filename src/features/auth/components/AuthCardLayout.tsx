"use client";

import { ArrowLeftOutlined } from "@ant-design/icons";
import { Card, Flex, Typography } from "antd";
import Link from "next/link";
import type { ReactNode } from "react";
import { ThemeToggle } from "@/components/ui";
import { orbitflowRadius, orbitflowSpacing } from "@/theme/tokens";

const { Title, Text } = Typography;

function OrbitFlowBrandMark() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <circle
        cx="12"
        cy="12"
        r="7.5"
        stroke="var(--of-on-primary)"
        strokeWidth="2.2"
      />
      <circle cx="12" cy="12" r="2.75" fill="var(--of-on-primary)" />
    </svg>
  );
}

interface AuthCardLayoutProps {
  title: string;
  subtitle: string;
  icon?: ReactNode;
  iconVariant?: "brand" | "tinted";
  children: ReactNode;
  cardFooter?: ReactNode;
  showBackToLogin?: boolean;
  belowCard?: ReactNode;
}

export function AuthCardLayout({
  title,
  subtitle,
  icon,
  iconVariant = "brand",
  children,
  cardFooter,
  showBackToLogin = false,
  belowCard,
}: AuthCardLayoutProps) {
  const isBrand = iconVariant === "brand";

  return (
    <Flex
      vertical
      align="center"
      justify="center"
      style={{
        position: "relative",
        minHeight: "100vh",
        width: "100%",
        backgroundColor: "var(--of-surface)",
        padding: orbitflowSpacing.gutterLg,
      }}
    >
{/* Top Left Brand Logo */}
<div
  style={{
    position: "absolute",
    top: orbitflowSpacing.gutterMd,
    left: orbitflowSpacing.gutterMd,
  }}
>
  <Link
    href="/"
    style={{
      display: "inline-flex",
      alignItems: "center",
      gap: 10,
      textDecoration: "none",
    }}
  >
    <div
      style={{
        width: 36,
        height: 36,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        borderRadius: orbitflowRadius.sm,
        backgroundColor: "var(--of-primary)",
      }}
    >
      <OrbitFlowBrandMark />
    </div>

    <span
      style={{
        fontSize: 19,
        fontWeight: 700,
        letterSpacing: "-0.5px",
        color: "var(--of-on-surface)",
      }}
    >
      OrbitFlow
    </span>
  </Link>
</div>
     
      <div
        style={{
          position: "absolute",
          top: orbitflowSpacing.gutterMd,
          right: orbitflowSpacing.gutterMd,
        }}
      >
        <ThemeToggle />
      </div>

      <div style={{ width: "100%", maxWidth: 420 }}>
        <Card
          styles={{
            body: {
              padding: `${orbitflowSpacing.gutterXl}px`,
            },
          }}
          style={{
            width: "100%",
            backgroundColor: "var(--of-surface-card)",
            border: "1px solid var(--of-border)",
            borderRadius: orbitflowRadius.md,
            boxShadow: "none",
          }}
        >
          <Flex
            vertical
            align="center"
            style={{
              textAlign: "center",
              marginBottom: orbitflowSpacing.gutterLg,
            }}
          >
            <Link
              href="/"
              aria-label="OrbitFlow Home"
              style={{
                display: "inline-flex",
                marginBottom: orbitflowSpacing.gutterMd,
              }}
            >
              <Flex
                align="center"
                justify="center"
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: orbitflowRadius.sm,
                  backgroundColor: isBrand
                    ? "var(--of-primary)"
                    : "var(--of-internal-bg)",
                  color: isBrand ? "var(--of-on-primary)" : "var(--of-primary)",
                  fontSize: 18,
                }}
              >
                {icon ?? <OrbitFlowBrandMark />}
              </Flex>
            </Link>

            <Title
              level={3}
              style={{
                margin: 0,
                fontSize: 24,
                lineHeight: "32px",
                fontWeight: 600,
                letterSpacing: "-0.02em",
                color: "var(--of-on-surface)",
              }}
            >
              {title}
            </Title>

            <Text
              style={{
                marginTop: 4,
                fontSize: 14,
                lineHeight: "20px",
                color: "var(--of-on-surface-muted)",
              }}
            >
              {subtitle}
            </Text>
          </Flex>

          {children}

          {(cardFooter || showBackToLogin) && (
            <div
              style={{
                marginTop: orbitflowSpacing.gutterLg,
                paddingTop: orbitflowSpacing.gutterMd,
                borderTop: "1px solid var(--of-border-subtle)",
              }}
            >
              {cardFooter ?? (
                <Flex justify="center">
                  <Link
                    href="/login"
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 6,
                      fontSize: 13,
                      fontWeight: 500,
                      color: "var(--of-on-surface-secondary)",
                    }}
                  >
                    <ArrowLeftOutlined style={{ fontSize: 12 }} />
                    <span>Back to Login</span>
                  </Link>
                </Flex>
              )}
            </div>
          )}
        </Card>

        {belowCard && (
          <div
            style={{
              marginTop: orbitflowSpacing.gutterMd,
              textAlign: "center",
              fontSize: 14,
              color: "var(--of-on-surface-muted)",
            }}
          >
            {belowCard}
          </div>
        )}
      </div>
    </Flex>
  );
}
