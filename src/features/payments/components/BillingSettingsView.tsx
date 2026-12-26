"use client";

import {
  CreditCardOutlined,
  ExportOutlined,
  RocketOutlined,
  SettingOutlined,
  StopOutlined,
} from "@ant-design/icons";
import { Alert, App, Flex, Progress, Table, Typography } from "antd";
import type { ColumnsType } from "antd/es/table";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import {
  AppButton,
  AppCard,
  EmptyState,
  LoadingSkeleton,
  StatusBadge,
} from "@/components/ui";
import { AiTokenUsageCard } from "@/features/ai/components/AiTokenUsageCard";
import {
  getStoredOrgId,
  persistActiveOrgId,
} from "@/features/organizations/api/organizations.api";
import {
  useMyOrganizationsQuery,
  useOrganizationDetailQuery,
} from "@/features/organizations/hooks/use-organizations";
import { parseApiError } from "@/lib/api/client";
import {
  selectActiveOrgId,
  setActiveOrgId,
  useAppDispatch,
  useAppSelector,
} from "@/store";
import { orbitflowRadius, orbitflowSpacing } from "@/theme/tokens";
import type { BillingHistoryItem } from "../api/payments.api";
import {
  useBillingHistoryQuery,
  useCheckoutMutation,
  usePortalSessionMutation,
  useSubscriptionQuery,
} from "../hooks/use-payments";

const { Text, Title } = Typography;

export function BillingSettingsView() {
  const dispatch = useAppDispatch();
  const searchParams = useSearchParams();
  const reduxOrgId = useAppSelector(selectActiveOrgId);
  const { message, modal } = App.useApp();
  const [actionError, setActionError] = useState<string | null>(null);
  const [canceledDismissed, setCanceledDismissed] = useState(false);
  const [historyPage, setHistoryPage] = useState(1);

  const isCanceled =
    searchParams.get("canceled") === "true" && !canceledDismissed;

  const myOrgsQuery = useMyOrganizationsQuery();
  const orgs = myOrgsQuery.data ?? [];
  const storedOrReduxOrgId = reduxOrgId ?? getStoredOrgId();
  const resolvedOrgId = myOrgsQuery.isSuccess
    ? (orgs.find((o) => o.id === storedOrReduxOrgId)?.id ?? orgs[0]?.id ?? null)
    : (storedOrReduxOrgId ?? null);

  useEffect(() => {
    if (resolvedOrgId && resolvedOrgId !== reduxOrgId) {
      persistActiveOrgId(resolvedOrgId);
      dispatch(setActiveOrgId(resolvedOrgId));
    }
  }, [resolvedOrgId, reduxOrgId, dispatch]);

  const orgDetailQuery = useOrganizationDetailQuery(resolvedOrgId);
  const subscriptionQuery = useSubscriptionQuery();
  const historyQuery = useBillingHistoryQuery({
    page: historyPage,
    limit: 10,
  });
  const checkoutMutation = useCheckoutMutation();
  const portalMutation = usePortalSessionMutation();

  if (
    myOrgsQuery.isLoading ||
    subscriptionQuery.isLoading ||
    (resolvedOrgId && orgDetailQuery.isLoading)
  ) {
    return <LoadingSkeleton variant="card" rows={4} />;
  }

  if (!resolvedOrgId) {
    return (
      <EmptyState
        title="No active organization"
        description="Select or create an organization to view subscription and billing details."
      />
    );
  }

  if (subscriptionQuery.isError) {
    return (
      <Alert
        type="error"
        showIcon
        title="Failed to load subscription details"
        description={parseApiError(subscriptionQuery.error).message}
        action={
          <AppButton
            size="small"
            onClick={() => void subscriptionQuery.refetch()}
          >
            Retry
          </AppButton>
        }
      />
    );
  }

  const subscription = subscriptionQuery.data ?? {
    organizationId: resolvedOrgId,
    plan: "FREE" as const,
    status: "ACTIVE",
    memberLimit: 5,
    storageLimitMb: 500,
    aiTokenLimit: 100000,
  };

  const activeMembers =
    subscription.activeSeats ??
    orgDetailQuery.data?.members?.filter((m) => m.status === "ACTIVE").length ??
    orgDetailQuery.data?._count?.members ??
    0;
  const seatLimit = Math.max(1, subscription.memberLimit || 5);
  const seatPercent = Math.min(
    100,
    Math.round((activeMembers / seatLimit) * 100),
  );
  const isPro = subscription.plan === "PRO";
  const renewalDate = subscription.currentPeriodEnd
    ? new Date(subscription.currentPeriodEnd).toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
      })
    : null;

  const handleUpgrade = async () => {
    setActionError(null);
    try {
      const res = await checkoutMutation.mutateAsync("PRO");
      if (res?.data?.checkoutUrl) {
        window.location.assign(res.data.checkoutUrl);
      }
    } catch (error) {
      const parsed = parseApiError(error);
      setActionError(parsed.message);
      message.error(parsed.message);
    }
  };

  const handleManageSubscription = async () => {
    setActionError(null);
    try {
      const res = await portalMutation.mutateAsync();
      if (res?.data?.url) {
        window.location.assign(res.data.url);
      }
    } catch (error) {
      const parsed = parseApiError(error);
      setActionError(parsed.message);
      message.error(parsed.message);
    }
  };

  const handleCancelSubscription = () => {
    modal.confirm({
      title: "Cancel your PRO subscription?",
      content:
        "Your Stripe subscription will be canceled immediately, and your organization will move to the Free plan with Free plan limits.",
      okText: "Cancel subscription",
      okButtonProps: { danger: true },
      cancelText: "Keep PRO",
      onOk: async () => {
        setActionError(null);
        try {
          await checkoutMutation.mutateAsync("FREE");
          message.success(
            "Your subscription was canceled. Your organization is now on the Free plan.",
          );
        } catch (error) {
          const parsed = parseApiError(error);
          setActionError(parsed.message);
          message.error(parsed.message);
          throw error;
        }
      },
    });
  };

  const historyColumns: ColumnsType<BillingHistoryItem> = [
    {
      title: "Date",
      dataIndex: "createdAt",
      key: "createdAt",
      render: (value: string) =>
        new Date(value).toLocaleDateString(undefined, {
          year: "numeric",
          month: "short",
          day: "numeric",
        }),
    },
    {
      title: "Description",
      dataIndex: "description",
      key: "description",
      render: (text: string) => <Text strong>{text}</Text>,
    },
    {
      title: "Amount",
      key: "amount",
      render: (_, record) => (
        <Text style={{ fontVariantNumeric: "tabular-nums" }}>
          {record.amount.toFixed(2)} {record.currency}
        </Text>
      ),
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (status: string) => (
        <StatusBadge
          status={
            status === "PAID"
              ? "APPROVED"
              : status === "OPEN" || status === "DRAFT"
                ? "CHANGES_REQUESTED"
                : "OVERDUE"
          }
          label={status}
        />
      ),
    },
    {
      title: "Invoice",
      dataIndex: "invoiceUrl",
      key: "invoiceUrl",
      align: "right",
      render: (url: string | null) =>
        url ? (
          <a href={url} target="_blank" rel="noopener noreferrer">
            <AppButton variant="ghost" size="small" icon={<ExportOutlined />}>
              View
            </AppButton>
          </a>
        ) : (
          <Text type="secondary">—</Text>
        ),
    },
  ];

  const historyItems = historyQuery.data?.data ?? [];
  const historyMeta = historyQuery.data?.meta;

  return (
    <Flex vertical gap={orbitflowSpacing.gutterLg} style={{ maxWidth: 820 }}>
      {isCanceled && (
        <Alert
          type="info"
          showIcon
          title="Checkout was canceled. No charges were applied."
          closable
          onClose={() => setCanceledDismissed(true)}
        />
      )}

      <AppCard padding="xl">
        <Flex vertical gap={orbitflowSpacing.gutterLg}>
          <Flex
            justify="space-between"
            align="flex-start"
            wrap="wrap"
            gap={orbitflowSpacing.gutterMd}
          >
            <Flex vertical gap={4}>
              <Flex align="center" gap={orbitflowSpacing.gutterSm} wrap="wrap">
                <Title level={5} style={{ margin: 0 }}>
                  Current Plan
                </Title>
                <StatusBadge
                  status={isPro ? "APPROVED" : "INTERNAL"}
                  label={subscription.plan}
                />
                <StatusBadge
                  status={
                    subscription.status === "ACTIVE" ||
                    subscription.status === "TRIALING"
                      ? "ACTIVE"
                      : subscription.status === "PAST_DUE"
                        ? "OVERDUE"
                        : "CHANGES_REQUESTED"
                  }
                  label={subscription.status}
                />
              </Flex>
              <Text type="secondary" style={{ fontSize: 13 }}>
                {isPro
                  ? renewalDate
                    ? subscription.cancelAtPeriodEnd
                      ? `PRO plan active until ${renewalDate} (cancels at period end).`
                      : `PRO plan renews on ${renewalDate}.`
                    : "Your organization is on the OrbitFlow PRO plan."
                  : "You are currently on the OrbitFlow Free tier."}
              </Text>
            </Flex>

            <Flex gap={orbitflowSpacing.gutterSm} wrap="wrap">
              {!isPro && (
                <AppButton
                  variant="primary"
                  icon={<RocketOutlined />}
                  loading={checkoutMutation.isPending}
                  onClick={() => void handleUpgrade()}
                >
                  Upgrade to PRO
                </AppButton>
              )}
              {isPro && subscription.hasStripeCustomer && (
                <AppButton
                  variant="secondary"
                  icon={<SettingOutlined />}
                  loading={portalMutation.isPending}
                  onClick={() => void handleManageSubscription()}
                >
                  Manage Subscription
                </AppButton>
              )}
              {isPro && (
                <AppButton
                  variant="destructive"
                  icon={<StopOutlined />}
                  loading={checkoutMutation.isPending}
                  onClick={handleCancelSubscription}
                >
                  Cancel Subscription
                </AppButton>
              )}
            </Flex>
          </Flex>

          {actionError && (
            <Alert
              type="error"
              showIcon
              title={actionError}
              closable
              onClose={() => setActionError(null)}
            />
          )}

          <div
            style={{
              padding: orbitflowSpacing.gutterMd,
              borderRadius: orbitflowRadius.md,
              backgroundColor: "var(--of-surface)",
              border: "1px solid var(--of-border)",
              display: "flex",
              flexDirection: "column",
              gap: orbitflowSpacing.gutterSm,
            }}
          >
            <Flex justify="space-between" align="center">
              <Text strong style={{ fontSize: 13 }}>
                Active Seats
              </Text>
              <Text
                style={{
                  fontSize: 13,
                  fontVariantNumeric: "tabular-nums",
                  color: "var(--of-on-surface-secondary)",
                }}
              >
                {activeMembers} / {seatLimit} members
              </Text>
            </Flex>
            <Progress
              percent={seatPercent}
              showInfo={false}
              status={seatPercent >= 100 ? "exception" : "active"}
              size="small"
            />
            <Flex
              wrap="wrap"
              gap={orbitflowSpacing.gutterLg}
              style={{ paddingTop: orbitflowSpacing.gutterXs }}
            >
              <Text type="secondary" style={{ fontSize: 12 }}>
                Storage quota: <strong>{subscription.storageLimitMb} MB</strong>
              </Text>
              <Text type="secondary" style={{ fontSize: 12 }}>
                AI token quota:{" "}
                <strong>{subscription.aiTokenLimit.toLocaleString()}</strong>
              </Text>
            </Flex>
          </div>
        </Flex>
      </AppCard>

      <AiTokenUsageCard
        organizationId={resolvedOrgId}
        onUpgradeClick={() => void handleUpgrade()}
        upgradeLoading={checkoutMutation.isPending}
      />

      <AppCard padding="xl">
        <Flex vertical gap={orbitflowSpacing.gutterMd}>
          <Flex align="center" gap={orbitflowSpacing.gutterSm}>
            <CreditCardOutlined
              style={{ color: "var(--of-on-surface-muted)" }}
            />
            <Title level={5} style={{ margin: 0 }}>
              Payment &amp; Billing History
            </Title>
          </Flex>

          {historyQuery.isLoading ? (
            <LoadingSkeleton variant="table" rows={3} />
          ) : historyItems.length === 0 ? (
            <EmptyState
              title="No payment history yet"
              description="Invoices and subscription receipts will appear here once payments are processed."
            />
          ) : (
            <Table<BillingHistoryItem>
              rowKey="id"
              columns={historyColumns}
              dataSource={historyItems}
              loading={historyQuery.isFetching}
              pagination={{
                current: historyMeta?.page ?? historyPage,
                pageSize: historyMeta?.limit ?? 10,
                total: historyMeta?.total ?? historyItems.length,
                onChange: (nextPage) => setHistoryPage(nextPage),
              }}
            />
          )}
        </Flex>
      </AppCard>
    </Flex>
  );
}
