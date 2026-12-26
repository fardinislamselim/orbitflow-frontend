"use client";

import { Flex, Progress, Typography } from "antd";
import {
  browserTzOffsetMinutes,
  useWorkspaceBurnRate,
} from "@/features/time-entries";
import { orbitflowSpacing } from "@/theme/tokens";

const { Text } = Typography;

interface RetainerUsageProps {
  workspaceId: string;
  retainerHours: number;
  /** Only managers may read logged hours; others see the retainer alone. */
  canSeeUsage: boolean;
}

/** Monthly retainer of a client workspace and how much of it is used this month. */
export function RetainerUsage({
  workspaceId,
  retainerHours,
  canSeeUsage,
}: RetainerUsageProps) {
  const burnQuery = useWorkspaceBurnRate(
    workspaceId,
    { tzOffsetMinutes: browserTzOffsetMinutes() },
    canSeeUsage,
  );
  const burn = burnQuery.data;
  const usedPercent = burn?.burnPercent ?? null;

  return (
    <Flex vertical gap={4} style={{ marginTop: orbitflowSpacing.gutterXs }}>
      <Flex justify="space-between">
        <Text style={{ fontSize: 12, color: "var(--of-on-surface-muted)" }}>
          Monthly Retainer
        </Text>
        <Text
          style={{
            fontSize: 12,
            color: "var(--of-on-surface-secondary)",
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {burn && usedPercent !== null
            ? `${burn.loggedHours} of ${retainerHours} hrs used`
            : `${retainerHours} hrs / mo`}
        </Text>
      </Flex>
      {usedPercent !== null ? (
        <Progress
          percent={Math.min(usedPercent, 100)}
          showInfo={false}
          size="small"
          strokeColor={
            usedPercent > 100 ? "var(--of-error-fg)" : "var(--of-primary)"
          }
          aria-label={`${usedPercent}% of the monthly retainer used`}
        />
      ) : null}
    </Flex>
  );
}
