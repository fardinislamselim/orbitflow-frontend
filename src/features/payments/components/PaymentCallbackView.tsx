"use client";

import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  StopOutlined,
} from "@ant-design/icons";
import { useQueryClient } from "@tanstack/react-query";
import { Flex, Typography } from "antd";
import Link from "next/link";
import { useEffect } from "react";
import { AppButton, LoadingSkeleton, StatusBadge } from "@/components/ui";
import { parseApiError } from "@/lib/api/client";
import { queryKeys } from "@/lib/query/query-keys";
import { orbitflowRadius, orbitflowSpacing } from "@/theme/tokens";
import { useVerifyPaymentSessionQuery } from "../hooks/use-payments";

const { Title, Text } = Typography;

interface PaymentCallbackViewProps {
  variant: "success" | "fail" | "cancel";
  sessionId?: string;
}

export function PaymentCallbackView({
  variant,
  sessionId,
}: PaymentCallbackViewProps) {
  const queryClient = useQueryClient();
  const verifyQuery = useVerifyPaymentSessionQuery(
    variant === "success" ? sessionId : undefined,
  );

  useEffect(() => {
    if (variant === "success" && verifyQuery.data?.verified) {
      void queryClient.invalidateQueries({ queryKey: queryKeys.payments.all });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.organizations.all,
      });
    }
  }, [variant, verifyQuery.data?.verified, queryClient]);

  if (variant === "success") {
    if (sessionId && (verifyQuery.isLoading || verifyQuery.isFetching)) {
      return <LoadingSkeleton variant="card" rows={4} />;
    }

    const isVerified = Boolean(verifyQuery.data?.verified);
    if (!sessionId || verifyQuery.isError || !isVerified) {
      const errorMessage = !sessionId
        ? "Missing payment session ID. Unable to verify checkout."
        : verifyQuery.isError
          ? parseApiError(verifyQuery.error).message
          : verifyQuery.data?.status &&
              ["canceled", "incomplete_expired", "incomplete", "unpaid"].includes(
                verifyQuery.data.status,
              )
            ? "This Stripe subscription is no longer active, so PRO was not activated."
            : "Payment session could not be verified.";

      return (
        <Flex
          vertical
          align="center"
          gap={orbitflowSpacing.gutterMd}
          style={{ textAlign: "center" }}
        >
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: orbitflowRadius.md,
              backgroundColor: "var(--of-error-bg)",
              color: "var(--of-error-fg)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 22,
            }}
          >
            <CloseCircleOutlined />
          </div>

          <StatusBadge status="OVERDUE" label="PAYMENT_UNVERIFIED" />

          <Flex vertical gap={4}>
            <Title
              level={3}
              style={{ margin: 0, color: "var(--of-on-surface)" }}
            >
              Verification Failed
            </Title>
            <Text style={{ color: "var(--of-on-surface-secondary)" }}>
              {errorMessage}
            </Text>
          </Flex>

          <Flex gap={orbitflowSpacing.gutterSm} wrap="wrap" justify="center">
            {sessionId ? (
              <AppButton
                variant="primary"
                onClick={() => void verifyQuery.refetch()}
              >
                Retry Verification
              </AppButton>
            ) : null}
            <Link href="/settings/billing">
              <AppButton variant="secondary">Go to Billing</AppButton>
            </Link>
          </Flex>
        </Flex>
      );
    }
  }

  const config =
    variant === "success"
      ? {
          icon: <CheckCircleOutlined />,
          iconBg: "var(--of-client-bg)",
          iconFg: "var(--of-client-fg)",
          badgeStatus: "APPROVED" as const,
          badgeLabel: "PAYMENT_SUCCEEDED",
          title: "Subscription Updated",
          description: verifyQuery.data?.plan
            ? `Your organization is now on the ${verifyQuery.data.plan} plan.`
            : "Your payment was processed successfully.",
        }
      : variant === "fail"
        ? {
            icon: <CloseCircleOutlined />,
            iconBg: "var(--of-error-bg)",
            iconFg: "var(--of-error-fg)",
            badgeStatus: "OVERDUE" as const,
            badgeLabel: "PAYMENT_FAILED",
            title: "Payment Failed",
            description:
              "We could not complete your payment. No charges were applied—please try again.",
          }
        : {
            icon: <StopOutlined />,
            iconBg: "var(--of-warning-bg)",
            iconFg: "var(--of-warning-fg)",
            badgeStatus: "CHANGES_REQUESTED" as const,
            badgeLabel: "PAYMENT_CANCELED",
            title: "Checkout Canceled",
            description:
              "You canceled the checkout flow. Your current subscription remains unchanged.",
          };

  return (
    <Flex
      vertical
      align="center"
      gap={orbitflowSpacing.gutterMd}
      style={{ textAlign: "center" }}
    >
      <div
        style={{
          width: 48,
          height: 48,
          borderRadius: orbitflowRadius.md,
          backgroundColor: config.iconBg,
          color: config.iconFg,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 22,
        }}
      >
        {config.icon}
      </div>

      <StatusBadge status={config.badgeStatus} label={config.badgeLabel} />

      <Flex vertical gap={4}>
        <Title level={3} style={{ margin: 0, color: "var(--of-on-surface)" }}>
          {config.title}
        </Title>
        <Text style={{ color: "var(--of-on-surface-secondary)" }}>
          {config.description}
        </Text>
      </Flex>

      {sessionId && (
        <Text
          style={{
            fontSize: 12,
            fontFamily: "var(--font-source-code-pro), monospace",
            color: "var(--of-on-surface-muted)",
          }}
        >
          Session: {sessionId}
        </Text>
      )}

      <Flex gap={orbitflowSpacing.gutterSm} wrap="wrap" justify="center">
        <Link href="/settings/billing">
          <AppButton variant="primary">Go to Billing</AppButton>
        </Link>
        <Link href="/dashboard">
          <AppButton variant="secondary">Back to Dashboard</AppButton>
        </Link>
      </Flex>
    </Flex>
  );
}
