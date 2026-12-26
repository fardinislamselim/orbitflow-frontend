"use client";

import { RocketOutlined, ThunderboltOutlined } from "@ant-design/icons";
import { Alert, Col, Flex, Progress, Row, Tag, Typography } from "antd";
import { AppButton, AppCard, LoadingSkeleton } from "@/components/ui";
import { parseApiError } from "@/lib/api/client";
import { orbitflowRadius, orbitflowSpacing } from "@/theme/tokens";
import { useAiUsageQuery } from "../hooks/use-ai";

const { Text, Title } = Typography;

interface AiTokenUsageCardProps {
  organizationId: string | null;
  onUpgradeClick?: () => void;
  upgradeLoading?: boolean;
}

export function AiTokenUsageCard({
  organizationId,
  onUpgradeClick,
  upgradeLoading = false,
}: AiTokenUsageCardProps) {
  const usageQuery = useAiUsageQuery(organizationId);

  if (usageQuery.isLoading) {
    return (
      <AppCard padding="xl">
        <LoadingSkeleton rows={3} />
      </AppCard>
    );
  }

  if (usageQuery.isError) {
    return (
      <AppCard padding="xl">
        <Alert
          type="warning"
          showIcon
          title="Unable to load AI token usage"
          description={parseApiError(usageQuery.error).message}
          action={
            <AppButton
              size="small"
              onClick={() => void usageQuery.refetch()}
            >
              Retry
            </AppButton>
          }
        />
      </AppCard>
    );
  }

  const usage = usageQuery.data;
  if (!usage) return null;

  const isPro = usage.planName === "PRO";
  const isNearLimit = usage.usagePercent >= 80;
  const isExhausted = usage.remainingTokens <= 0;
  const resetDateFormatted = new Date(usage.resetDate).toLocaleDateString(
    undefined,
    { year: "numeric", month: "short", day: "numeric" },
  );

  return (
    <AppCard padding="xl">
      <Flex vertical gap={orbitflowSpacing.gutterMd}>
        <Flex justify="space-between" align="center" wrap gap={8}>
          <Flex align="center" gap={8}>
            <ThunderboltOutlined style={{ color: "var(--of-primary)", fontSize: 18 }} />
            <div>
              <Title level={5} style={{ margin: 0 }}>
                AI Token Usage
              </Title>
              <Text type="secondary" style={{ fontSize: 12 }}>
                Monthly Gemini token quota for Brief-to-Tasks and Weekly Reports
              </Text>
            </div>
          </Flex>

          <Tag
            color={isPro ? "blue" : "default"}
            style={{ marginInlineEnd: 0, fontWeight: 600 }}
          >
            {usage.planName} PLAN
          </Tag>
        </Flex>

        {(isNearLimit || isExhausted) && (
          <Alert
            type={isExhausted ? "error" : "warning"}
            showIcon
            title={
              isExhausted
                ? "Monthly AI token limit reached"
                : "Approaching monthly AI token limit"
            }
            description={
              isPro
                ? `You have used ${usage.usagePercent}% of your monthly Pro AI quota. Quota resets on ${resetDateFormatted}.`
                : "Upgrade to the Pro plan to unlock 250,000 monthly AI tokens."
            }
            action={
              !isPro && onUpgradeClick ? (
                <AppButton
                  type="primary"
                  size="small"
                  icon={<RocketOutlined />}
                  loading={upgradeLoading}
                  onClick={onUpgradeClick}
                >
                  Upgrade to PRO
                </AppButton>
              ) : undefined
            }
          />
        )}

        <div
          style={{
            padding: orbitflowSpacing.gutterMd,
            borderRadius: orbitflowRadius.md,
            backgroundColor: "var(--of-surface)",
            border: "1px solid var(--of-border)",
          }}
        >
          <Flex justify="space-between" align="center" wrap gap={8}>
            <Text strong style={{ fontSize: 13 }}>
              Monthly Consumption
            </Text>
            <Text
              style={{
                fontSize: 13,
                fontVariantNumeric: "tabular-nums",
                color: "var(--of-on-surface-secondary)",
              }}
            >
              {usage.usedTokens.toLocaleString()} /{" "}
              {usage.limitTokens.toLocaleString()} tokens ({usage.usagePercent}%)
            </Text>
          </Flex>

          <Progress
            percent={usage.usagePercent}
            showInfo={false}
            status={isExhausted ? "exception" : isNearLimit ? "active" : "normal"}
            size="small"
            style={{ marginTop: 8, marginBottom: 12 }}
          />

          <Row gutter={[16, 12]}>
            <Col xs={12} sm={6}>
              <Text type="secondary" style={{ fontSize: 12, display: "block" }}>
                Used
              </Text>
              <Text strong style={{ fontVariantNumeric: "tabular-nums" }}>
                {usage.usedTokens.toLocaleString()}
              </Text>
            </Col>
            <Col xs={12} sm={6}>
              <Text type="secondary" style={{ fontSize: 12, display: "block" }}>
                Remaining
              </Text>
              <Text strong style={{ fontVariantNumeric: "tabular-nums" }}>
                {usage.remainingTokens.toLocaleString()}
              </Text>
            </Col>
            <Col xs={12} sm={6}>
              <Text type="secondary" style={{ fontSize: 12, display: "block" }}>
                Brief-to-Tasks
              </Text>
              <Text style={{ fontVariantNumeric: "tabular-nums" }}>
                {usage.breakdown.BRIEF_TO_TASKS.toLocaleString()}
              </Text>
            </Col>
            <Col xs={12} sm={6}>
              <Text type="secondary" style={{ fontSize: 12, display: "block" }}>
                Weekly Reports
              </Text>
              <Text style={{ fontVariantNumeric: "tabular-nums" }}>
                {usage.breakdown.WEEKLY_REPORT.toLocaleString()}
              </Text>
            </Col>
          </Row>

          <div
            style={{
              marginTop: 12,
              paddingTop: 10,
              borderTop: "1px solid var(--of-border)",
            }}
          >
            <Text type="secondary" style={{ fontSize: 12 }}>
              Quota resets on <strong>{resetDateFormatted}</strong>
            </Text>
          </div>
        </div>
      </Flex>
    </AppCard>
  );
}
