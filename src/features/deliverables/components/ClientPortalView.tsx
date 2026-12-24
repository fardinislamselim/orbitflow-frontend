"use client";

import { Alert, Flex, Pagination, Space, Typography } from "antd";
import { useMemo, useState } from "react";
import {
  AppButton,
  AppCard,
  EmptyState,
  KpiCard,
  LoadingSkeleton,
  PageHeader,
  StatusBadge,
} from "@/components/ui";
import { useMyOrganizationsQuery } from "@/features/organizations/hooks/use-organizations";
import { parseApiError } from "@/lib/api/client";
import { selectActiveOrgId, useAppSelector } from "@/store";
import { orbitflowRadius, orbitflowSpacing, orbitflowTypography } from "@/theme/tokens";
import { useDeliverablesQuery } from "../hooks/use-deliverables";
import type { Deliverable } from "../types/deliverables.types";
import { DeliverableReviewModals } from "./DeliverableReviewModals";

const { Text, Title } = Typography;

function formatShortDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
  });
}

export function ClientPortalView() {
  const [page, setPage] = useState(1);
  const activeOrgId = useAppSelector(selectActiveOrgId);
  const orgsQuery = useMyOrganizationsQuery();
  const activeOrg = (orgsQuery.data ?? []).find((o) => o.id === activeOrgId);
  const canApprove = activeOrg?.role !== "CLIENT_VIEWER";

  const deliverablesQuery = useDeliverablesQuery({ page, limit: 20 });
  const deliverables = deliverablesQuery.data?.data ?? [];
  const meta = deliverablesQuery.data?.meta;

  const [reviewTarget, setReviewTarget] = useState<Deliverable | null>(null);
  const [approveOpen, setApproveOpen] = useState(false);
  const [changesOpen, setChangesOpen] = useState(false);

  const clientDeliverables = useMemo(
    () =>
      deliverables.filter(
        (d) => d.project?.workspace?.type === "CLIENT",
      ),
    [deliverables],
  );

  const pendingReviews = useMemo(
    () =>
      clientDeliverables.filter(
        (d) => d.status === "SUBMITTED" || d.status === "IN_REVIEW",
      ),
    [clientDeliverables],
  );

  const approvedCount = useMemo(
    () => clientDeliverables.filter((d) => d.status === "APPROVED").length,
    [clientDeliverables],
  );

  if (deliverablesQuery.isLoading) {
    return <LoadingSkeleton variant="page" rows={5} />;
  }

  if (deliverablesQuery.isError) {
    return (
      <Alert
        type="error"
        showIcon
        title="Unable to load Client Portal"
        description={parseApiError(deliverablesQuery.error).message}
        action={
          <AppButton
            size="small"
            onClick={() => void deliverablesQuery.refetch()}
          >
            Retry
          </AppButton>
        }
      />
    );
  }

  return (
    <Flex vertical gap={orbitflowSpacing.gutterLg}>
      <PageHeader
        title="Client Portal"
        subtitle="Review pending deliverables, track progress, and approve completed work."
      />

      <div className="of-grid-3">
        <KpiCard
          label="Pending Reviews"
          value={pendingReviews.length}
          trend="Awaiting Sign-off"
          trendTone={pendingReviews.length > 0 ? "warning" : "neutral"}
        />
        <KpiCard
          label="Approved Deliverables"
          value={approvedCount}
          trend="Signed Off"
          trendTone="positive"
        />
        <KpiCard
          label="Total Shared Deliverables"
          value={clientDeliverables.length}
          trend="CLIENT_VISIBLE"
          trendTone="neutral"
        />
      </div>

      <Flex vertical gap={orbitflowSpacing.gutterSm}>
        <Flex justify="space-between" align="center">
          <Title level={5} style={{ margin: 0, color: "var(--of-on-surface)" }}>
            Pending Deliverables for Review
          </Title>
          <Text style={{ fontSize: 12, color: "var(--of-on-surface-muted)" }}>
            {pendingReviews.length} awaiting your sign-off
          </Text>
        </Flex>

        {pendingReviews.length === 0 ? (
          <EmptyState
            title="All caught up!"
            description="There are no client deliverables waiting for your review right now."
          />
        ) : (
          <div className="of-grid-2">
            {pendingReviews.map((item) => {
              const latest = item.versions[0];
              return (
                <AppCard
                  key={item.id}
                  padding="lg"
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    gap: orbitflowSpacing.gutterMd,
                    height: "100%",
                  }}
                >
                  <Flex vertical gap={orbitflowSpacing.gutterSm}>
                    <Flex justify="space-between" align="center">
                      <Flex align="center" gap={orbitflowSpacing.gutterXs}>
                        <StatusBadge status="IN_REVIEW" label={item.status} />
                        {latest && (
                          <span
                            style={{
                              padding: "1px 6px",
                              borderRadius: orbitflowRadius.sm,
                              backgroundColor: "var(--of-surface)",
                              border: "1px solid var(--of-border)",
                              fontFamily:
                                "var(--font-source-code-pro), monospace",
                              fontSize: 12,
                              color: "var(--of-on-surface-secondary)",
                            }}
                          >
                            v{latest.versionNumber}
                          </span>
                        )}
                      </Flex>
                      <Text
                        style={{
                          fontSize: 12,
                          color: "var(--of-on-surface-muted)",
                          fontVariantNumeric: "tabular-nums",
                        }}
                      >
                        Submitted {formatShortDate(item.updatedAt)}
                      </Text>
                    </Flex>

                    <Text
                      style={{
                        fontSize: orbitflowTypography.scale.titleMd.fontSize,
                        fontWeight: orbitflowTypography.scale.titleMd.fontWeight,
                        color: "var(--of-on-surface)",
                      }}
                    >
                      {item.title}
                    </Text>

                    <Text style={{ color: "var(--of-on-surface-secondary)" }}>
                      {item.project.name} —{" "}
                      {latest?.changeNote ||
                        item.description ||
                        "Ready for review."}
                    </Text>
                  </Flex>

                  <Flex
                    justify="space-between"
                    align="center"
                    wrap="wrap"
                    gap={orbitflowSpacing.gutterSm}
                    style={{
                      paddingTop: orbitflowSpacing.gutterSm,
                      borderTop: "1px solid var(--of-border-subtle)",
                    }}
                  >
                    {latest ? (
                      <a
                        href={latest.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          fontSize: 13,
                          fontWeight: 500,
                          color: "var(--of-primary)",
                        }}
                      >
                        Preview {latest.fileName} ↗
                      </a>
                    ) : (
                      <span />
                    )}

                    <Flex gap={orbitflowSpacing.gutterSm}>
                      <AppButton
                        variant="secondary"
                        onClick={() => {
                          setReviewTarget(item);
                          setChangesOpen(true);
                        }}
                      >
                        Request Changes
                      </AppButton>
                      {canApprove && (
                        <AppButton
                          variant="primary"
                          onClick={() => {
                            setReviewTarget(item);
                            setApproveOpen(true);
                          }}
                        >
                          Approve
                        </AppButton>
                      )}
                    </Flex>
                  </Flex>
                </AppCard>
              );
            })}
          </div>
        )}
      </Flex>

      {clientDeliverables.length > 0 && (
        <AppCard padding="lg">
          <Flex vertical gap={orbitflowSpacing.gutterMd}>
            <Title level={5} style={{ margin: 0, color: "var(--of-on-surface)" }}>
              All Client-Visible Deliverables
            </Title>
            <Space
              orientation="vertical"
              size={orbitflowSpacing.gutterSm}
              style={{ width: "100%" }}
            >
              {clientDeliverables.map((item) => (
                <Flex
                  key={item.id}
                  justify="space-between"
                  align="center"
                  wrap="wrap"
                  gap={8}
                  style={{
                    paddingBlock: orbitflowSpacing.gutterXs,
                    borderBottom: "1px solid var(--of-border-subtle)",
                  }}
                >
                  <Flex vertical>
                    <Text
                      style={{ fontWeight: 500, color: "var(--of-on-surface)" }}
                    >
                      {item.title}
                    </Text>
                    <Text
                      style={{
                        fontSize: 12,
                        color: "var(--of-on-surface-muted)",
                      }}
                    >
                      {item.project.name} · {formatShortDate(item.updatedAt)}
                    </Text>
                  </Flex>
                  <Flex align="center" gap={8}>
                    <StatusBadge status="CLIENT_VISIBLE" />
                    <StatusBadge
                      status={
                        item.status === "APPROVED"
                          ? "APPROVED"
                          : item.status === "CHANGES_REQUESTED"
                            ? "CHANGES_REQUESTED"
                            : "IN_REVIEW"
                      }
                      label={item.status}
                    />
                  </Flex>
                </Flex>
              ))}
            </Space>
          </Flex>
        </AppCard>
      )}

      {meta && meta.total > meta.limit ? (
        <Flex justify="end">
          <Pagination
            current={meta.page}
            pageSize={meta.limit}
            total={meta.total}
            showSizeChanger={false}
            onChange={(nextPage) => setPage(nextPage)}
          />
        </Flex>
      ) : null}

      {reviewTarget && reviewTarget.versions[0] && (
        <DeliverableReviewModals
          deliverableId={reviewTarget.id}
          deliverableTitle={reviewTarget.title}
          versionId={reviewTarget.versions[0].id}
          versionNumber={reviewTarget.versions[0].versionNumber}
          approveOpen={approveOpen}
          changesOpen={changesOpen}
          onCloseApprove={() => setApproveOpen(false)}
          onCloseChanges={() => setChangesOpen(false)}
        />
      )}
    </Flex>
  );
}
