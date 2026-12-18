"use client";

import { Card, Flex, Skeleton } from "antd";
import {
  orbitflowColors,
  orbitflowRadius,
  orbitflowSpacing,
} from "@/theme/tokens";

export type AuthLoadingVariant =
  "default" | "login" | "register" | "otp" | "forgot" | "reset" | "invitation";

interface AuthVariantConfig {
  fieldCount: number;
  isOtp?: boolean;
  hasRememberRow?: boolean;
  hasOAuth?: boolean;
  hasExternalFooter?: boolean;
  hasCardFooter?: boolean;
}

const VARIANT_CONFIG: Record<AuthLoadingVariant, AuthVariantConfig> = {
  default: {
    fieldCount: 2,
    hasCardFooter: true,
  },
  login: {
    fieldCount: 2,
    hasRememberRow: true,
    hasOAuth: true,
    hasExternalFooter: true,
  },
  register: {
    fieldCount: 4,
    hasOAuth: true,
    hasExternalFooter: true,
  },
  otp: {
    fieldCount: 0,
    isOtp: true,
    hasCardFooter: true,
  },
  forgot: {
    fieldCount: 1,
    hasCardFooter: true,
  },
  reset: {
    fieldCount: 2,
    hasCardFooter: true,
  },
  invitation: {
    fieldCount: 3,
    hasCardFooter: true,
  },
};

const FIELD_KEYS = ["field-1", "field-2", "field-3", "field-4"] as const;
const OTP_KEYS = [
  "otp-1",
  "otp-2",
  "otp-3",
  "otp-4",
  "otp-5",
  "otp-6",
] as const;

function SkeletonField() {
  return (
    <Flex vertical gap={6}>
      <Skeleton.Input
        active
        size="small"
        style={{ width: 96, minWidth: 96, height: 14 }}
      />
      <Skeleton.Input
        active
        size="large"
        block
        style={{ height: 40, borderRadius: orbitflowRadius.md }}
      />
    </Flex>
  );
}

interface AuthLoadingSkeletonProps {
  variant?: AuthLoadingVariant;
}

export function AuthLoadingSkeleton({
  variant = "default",
}: AuthLoadingSkeletonProps) {
  const config = VARIANT_CONFIG[variant];

  return (
    <Flex
      vertical
      align="center"
      justify="center"
      aria-busy="true"
      aria-label="Loading authentication page"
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
            style={{ marginBottom: orbitflowSpacing.gutterLg }}
          >
            <Skeleton.Avatar
              active
              shape="square"
              size={40}
              style={{
                borderRadius: 10,
                marginBottom: orbitflowSpacing.gutterMd,
              }}
            />
            <Skeleton.Input
              active
              size="small"
              style={{
                width: 180,
                minWidth: 180,
                height: 26,
                marginBottom: 8,
              }}
            />
            <Skeleton.Input
              active
              size="small"
              style={{
                width: 240,
                minWidth: 240,
                height: 16,
              }}
            />
          </Flex>

          <Flex vertical gap={orbitflowSpacing.gutterMd}>
            {config.isOtp ? (
              <Flex
                justify="space-between"
                gap={8}
                style={{ marginBottom: orbitflowSpacing.gutterXs }}
              >
                {OTP_KEYS.map((key) => (
                  <Skeleton.Avatar
                    key={key}
                    active
                    shape="square"
                    size={48}
                    style={{ borderRadius: orbitflowRadius.md }}
                  />
                ))}
              </Flex>
            ) : (
              FIELD_KEYS.slice(0, config.fieldCount).map((key) => (
                <SkeletonField key={key} />
              ))
            )}

            {config.hasRememberRow && (
              <Flex align="center" justify="space-between">
                <Skeleton.Input
                  active
                  size="small"
                  style={{ width: 104, minWidth: 104, height: 16 }}
                />
                <Skeleton.Input
                  active
                  size="small"
                  style={{ width: 108, minWidth: 108, height: 16 }}
                />
              </Flex>
            )}

            <Skeleton.Button
              active
              size="large"
              block
              style={{
                height: 40,
                marginTop: orbitflowSpacing.gutterXs,
                borderRadius: orbitflowRadius.sm,
              }}
            />
          </Flex>

          {config.hasOAuth && (
            <Flex
              vertical
              gap={orbitflowSpacing.gutterLg}
              style={{ marginTop: orbitflowSpacing.gutterLg }}
            >
              <Flex align="center" justify="center">
                <Skeleton.Input
                  active
                  size="small"
                  block
                  style={{ height: 12 }}
                />
              </Flex>
              <Skeleton.Button
                active
                size="large"
                block
                style={{
                  height: 40,
                  borderRadius: orbitflowRadius.sm,
                }}
              />
            </Flex>
          )}

          {config.hasCardFooter && (
            <div
              style={{
                marginTop: orbitflowSpacing.gutterLg,
                paddingTop: orbitflowSpacing.gutterMd,
                borderTop: `1px solid ${orbitflowColors.light.borderSubtle}`,
              }}
            >
              <Flex justify={config.isOtp ? "space-between" : "center"}>
                <Skeleton.Input
                  active
                  size="small"
                  style={{ width: 120, minWidth: 120, height: 16 }}
                />
                {config.isOtp && (
                  <Skeleton.Input
                    active
                    size="small"
                    style={{ width: 96, minWidth: 96, height: 16 }}
                  />
                )}
              </Flex>
            </div>
          )}
        </Card>

        {config.hasExternalFooter && (
          <Flex
            justify="center"
            style={{ marginTop: orbitflowSpacing.gutterMd }}
          >
            <Skeleton.Input
              active
              size="small"
              style={{ width: 196, minWidth: 196, height: 16 }}
            />
          </Flex>
        )}
      </div>
    </Flex>
  );
}
