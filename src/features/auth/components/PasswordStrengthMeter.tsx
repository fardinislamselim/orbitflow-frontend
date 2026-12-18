"use client";

import { Flex, Typography } from "antd";
import {
  orbitflowColors,
  orbitflowRadius,
  orbitflowSpacing,
} from "@/theme/tokens";

const { Text } = Typography;

interface PasswordStrengthMeterProps {
  password: string;
  helperText?: string;
}

function calculatePasswordStrength(password: string): number {
  if (!password) return 0;

  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  return Math.max(1, score);
}

function getActiveSegmentColor(score: number): string {
  if (score <= 1) return orbitflowColors.light.onErrorContainer;
  if (score === 2) return orbitflowColors.light.primary;
  if (score === 3) return orbitflowColors.light.primary;
  return orbitflowColors.light.onClientContainer;
}

export function PasswordStrengthMeter({
  password,
  helperText,
}: PasswordStrengthMeterProps) {
  const score = calculatePasswordStrength(password);
  const activeColor = getActiveSegmentColor(score);
  const segments = [1, 2, 3, 4] as const;

  return (
    <div style={{ marginTop: orbitflowSpacing.gutterSm }}>
      <Flex gap={6}>
        {segments.map((segment) => {
          const isActive = score >= segment;
          return (
            <div
              key={segment}
              style={{
                flex: 1,
                height: 3,
                borderRadius: orbitflowRadius.full,
                backgroundColor: isActive
                  ? activeColor
                  : orbitflowColors.light.border,
                transition: "background-color 150ms ease-out",
              }}
            />
          );
        })}
      </Flex>

      {helperText && (
        <Text
          style={{
            display: "block",
            marginTop: 6,
            fontSize: 12,
            lineHeight: "16px",
            color: orbitflowColors.light.onSurfaceMuted,
          }}
        >
          {helperText}
        </Text>
      )}
    </div>
  );
}
