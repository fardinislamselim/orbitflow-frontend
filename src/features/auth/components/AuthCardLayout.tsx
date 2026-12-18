"use client";

import { ArrowLeftOutlined } from "@ant-design/icons";
import { Card, Flex, Typography } from "antd";
import Link from "next/link";
import type { ReactNode } from "react";
import {
  orbitflowColors,
  orbitflowRadius,
  orbitflowSpacing,
} from "@/theme/tokens";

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
        stroke={orbitflowColors.light.onPrimary}
        strokeWidth="2.2"
      />
      <circle cx="12" cy="12" r="2.75" fill={orbitflowColors.light.onPrimary} />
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
        minHeight: "100vh",
        width: "100%",
        backgroundColor: orbitflowColors.light.surface,
        padding: orbitflowSpacing.gutterLg,
      }}
    >
      <div style={{ width: "100%", maxWidth: 420 }}>
        <Card
          styles={{
            body: {
              padding: `${orbitflowSpacing.gutterXl}px 28px`,
            },
          }}
          style={{
            width: "100%",
            backgroundColor: orbitflowColors.light.surfaceCard,
            border: `1px solid ${orbitflowColors.light.border}`,
            borderRadius: orbitflowRadius.lg,
            boxShadow: "0 1px 2px 0 rgba(15, 23, 42, 0.04)",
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
            <Flex
              align="center"
              justify="center"
              style={{
                width: 40,
                height: 40,
                borderRadius: 10,
                marginBottom: orbitflowSpacing.gutterMd,
                backgroundColor: isBrand
                  ? orbitflowColors.light.primary
                  : orbitflowColors.light.internalContainer,
                color: isBrand
                  ? orbitflowColors.light.onPrimary
                  : orbitflowColors.light.primary,
                fontSize: 18,
              }}
            >
              {icon ?? <OrbitFlowBrandMark />}
            </Flex>

            <Title
              level={3}
              style={{
                margin: 0,
                fontSize: 22,
                lineHeight: "30px",
                fontWeight: 600,
                letterSpacing: "-0.02em",
                color: orbitflowColors.light.onSurface,
              }}
            >
              {title}
            </Title>

            <Text
              style={{
                marginTop: 6,
                fontSize: 14,
                lineHeight: "20px",
                color: orbitflowColors.light.onSurfaceMuted,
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
                borderTop: `1px solid ${orbitflowColors.light.borderSubtle}`,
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
                      color: orbitflowColors.light.onSurfaceSecondary,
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
              fontSize: 13,
              color: orbitflowColors.light.onSurfaceMuted,
            }}
          >
            {belowCard}
          </div>
        )}
      </div>
    </Flex>
  );
}
