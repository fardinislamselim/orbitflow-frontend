"use client";

import {
  FileTextOutlined,
  LockOutlined,
  PlusOutlined,
} from "@ant-design/icons";
import { Alert, Avatar, Flex, Grid, Pagination, Select, Typography } from "antd";
import { useEffect, useMemo, useState } from "react";
import {
  AppButton,
  AppCard,
  EmptyState,
  LoadingSkeleton,
  PageHeader,
  StatusBadge,
} from "@/components/ui";
import { useMyOrganizationsQuery } from "@/features/organizations/hooks/use-organizations";
import { parseApiError } from "@/lib/api/client";
import { selectActiveOrgId, useAppSelector } from "@/store";
import {
  orbitflowRadius,
  orbitflowSpacing,
  orbitflowTypography,
} from "@/theme/tokens";
import { useDeliverablesQuery } from "../hooks/use-deliverables";
import type {
  Deliverable,
  DeliverableStatus,
} from "../types/deliverables.types";
import { DeliverableReviewModals } from "./DeliverableReviewModals";
import { SubmitDeliverableModal } from "./SubmitDeliverableModal";
import { UploadVersionModal } from "./UploadVersionModal";

const { Text, Title, Paragraph } = Typography;

function mapStatusBadge(
  status: DeliverableStatus,
): "IN_REVIEW" | "APPROVED" | "CHANGES_REQUESTED" {
  if (status === "APPROVED") return "APPROVED";
  if (status === "CHANGES_REQUESTED") return "CHANGES_REQUESTED";
  return "IN_REVIEW";
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
}

export function DeliverablesWorkspaceView({
  initialSelectedId,
  projectId,
}: {
  initialSelectedId?: string;
  projectId?: string;
}) {
  const activeOrgId = useAppSelector(selectActiveOrgId);
  const screens = Grid.useBreakpoint();
  const orgsQuery = useMyOrganizationsQuery();
  const orgs = orgsQuery.data ?? [];
  const activeOrg = useMemo(
    () => orgs.find((o) => o.id === activeOrgId) ?? orgs[0] ?? null,
    [orgs, activeOrgId],
  );

  const [statusFilter, setStatusFilter] = useState<
    DeliverableStatus | undefined
  >(undefined);
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState<string | null>(
    initialSelectedId ?? null,
  );
  const [selectedVersionId, setSelectedVersionId] = useState<string | null>(
    null,
  );
  const [submitOpen, setSubmitOpen] = useState(false);
  const [uploadVersionOpen, setUploadVersionOpen] = useState(false);
  const [approveOpen, setApproveOpen] = useState(false);
  const [changesOpen, setChangesOpen] = useState(false);

  useEffect(() => {
    setPage(1);
  }, [projectId]);

  const deliverablesQuery = useDeliverablesQuery({
    projectId,
    status: statusFilter,
    page,
    limit: 20,
  });

  const deliverables = deliverablesQuery.data?.data ?? [];
  const meta = deliverablesQuery.data?.meta;

  useEffect(() => {
    if (deliverables.length > 0 && !deliverables.some((d) => d.id === selectedId)) {
      setSelectedId(deliverables[0]?.id ?? null);
    }
  }, [deliverables, selectedId]);

  const selectedDeliverable: Deliverable | null = useMemo(
    () => deliverables.find((d) => d.id === selectedId) ?? deliverables[0] ?? null,
    [deliverables, selectedId],
  );

  const versions = selectedDeliverable?.versions ?? [];
  const latestVersion = versions[0] ?? null;

  useEffect(() => {
    setSelectedVersionId(latestVersion?.id ?? null);
  }, [latestVersion?.id]);

  const activeVersion = useMemo(
    () =>
      versions.find((v) => v.id === selectedVersionId) ?? latestVersion ?? null,
    [versions, selectedVersionId, latestVersion],
  );

  const role = activeOrg?.role;
  const canSubmit = !role || role === "ORG_ADMIN" || role === "PROJECT_MANAGER";
  const canReview =
    !role || role === "ORG_ADMIN" || role === "CLIENT_APPROVER";

  const isLatestSelected =
    Boolean(activeVersion) && activeVersion?.id === latestVersion?.id;
  const isReviewable =
    isLatestSelected &&
    (selectedDeliverable?.status === "SUBMITTED" ||
      selectedDeliverable?.status === "IN_REVIEW");

  return (
    <Flex vertical gap={orbitflowSpacing.gutterLg}>
      <PageHeader
        title="Deliverables"
        subtitle="Manage deliverable submissions, version history, and client sign-off."
        actions={
          <Flex align="center" gap={orbitflowSpacing.gutterSm} wrap="wrap">
            <Select
              allowClear
              placeholder="All Statuses"
              value={statusFilter}
              onChange={(val) => {
              setPage(1);
              setStatusFilter(val);
            }}
              style={{ width: 180 }}
              options={[
                { label: "SUBMITTED", value: "SUBMITTED" },
                { label: "IN_REVIEW", value: "IN_REVIEW" },
                { label: "APPROVED", value: "APPROVED" },
                { label: "CHANGES_REQUESTED", value: "CHANGES_REQUESTED" },
              ]}
            />
            {canSubmit && (
              <AppButton
                variant="primary"
                icon={<PlusOutlined />}
                onClick={() => setSubmitOpen(true)}
              >
                Submit Deliverable
              </AppButton>
            )}
          </Flex>
        }
      />

      {deliverablesQuery.isLoading ? (
        <LoadingSkeleton variant="page" rows={6} />
      ) : deliverablesQuery.isError ? (
        <Alert
          type="error"
          showIcon
          title="Unable to load deliverables"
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
      ) : deliverables.length === 0 ? (
        <EmptyState
          title="No deliverables found"
          description="Submit a deliverable to share files with your client or team for versioned review and sign-off."
          action={
            canSubmit ? (
              <AppButton
                variant="primary"
                icon={<PlusOutlined />}
                onClick={() => setSubmitOpen(true)}
              >
                Submit Deliverable
              </AppButton>
            ) : undefined
          }
        />
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: screens.md
              ? "minmax(260px, 1fr) minmax(0, 2fr)"
              : "1fr",
            gap: orbitflowSpacing.gutterLg,
            alignItems: "start",
          }}
        >
          <Flex vertical gap={orbitflowSpacing.gutterSm}>
            {deliverables.map((item) => {
              const latest = item.versions[0];
              const isSelected = item.id === selectedDeliverable?.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  style={{
                    width: "100%",
                    textAlign: "left",
                    padding: orbitflowSpacing.gutterMd,
                    borderRadius: orbitflowRadius.md,
                    cursor: "pointer",
                    backgroundColor: "var(--of-surface-card)",
                    border: isSelected
                      ? "2px solid var(--of-primary)"
                      : "1px solid var(--of-border)",
                    display: "flex",
                    flexDirection: "column",
                    gap: orbitflowSpacing.gutterSm,
                  }}
                >
                  <Flex justify="space-between" align="flex-start" gap={8}>
                    <Text
                      style={{
                        fontWeight: 500,
                        color: "var(--of-on-surface)",
                      }}
                    >
                      {item.title}
                    </Text>
                    {latest && (
                      <span
                        style={{
                          padding: "1px 6px",
                          borderRadius: orbitflowRadius.sm,
                          backgroundColor: isSelected
                            ? "var(--of-internal-bg)"
                            : "var(--of-border-subtle)",
                          color: isSelected
                            ? "var(--of-internal-fg)"
                            : "var(--of-on-surface-secondary)",
                          fontFamily:
                            "var(--font-source-code-pro), monospace",
                          fontSize: 12,
                          fontWeight: 500,
                        }}
                      >
                        v{latest.versionNumber}
                      </span>
                    )}
                  </Flex>

                  <Flex justify="space-between" align="center" gap={8}>
                    <StatusBadge
                      status={mapStatusBadge(item.status)}
                      label={item.status}
                    />
                    <Text
                      style={{
                        fontSize: 12,
                        color: "var(--of-on-surface-muted)",
                        fontVariantNumeric: "tabular-nums",
                      }}
                    >
                      {formatDate(item.updatedAt)}
                    </Text>
                  </Flex>
                </button>
              );
            })}
            {meta && meta.total > meta.limit ? (
              <Flex justify="center" style={{ paddingTop: 8 }}>
                <Pagination
                  size="small"
                  current={meta.page}
                  pageSize={meta.limit}
                  total={meta.total}
                  showSizeChanger={false}
                  onChange={(nextPage) => setPage(nextPage)}
                />
              </Flex>
            ) : null}
          </Flex>

          {selectedDeliverable && (
            <AppCard padding="lg">
              <Flex vertical gap={orbitflowSpacing.gutterLg}>
                <Flex vertical gap={orbitflowSpacing.gutterMd}>
                  <Flex justify="space-between" align="center" wrap="wrap" gap={8}>
                    <Flex align="center" gap={orbitflowSpacing.gutterSm} wrap="wrap">
                      <Title
                        level={4}
                        style={{ margin: 0, color: "var(--of-on-surface)" }}
                      >
                        {selectedDeliverable.title}
                      </Title>
                      <StatusBadge
                        status={mapStatusBadge(selectedDeliverable.status)}
                        label={selectedDeliverable.status}
                      />
                      <StatusBadge
                        status={selectedDeliverable.project.workspace.type}
                        label={
                          selectedDeliverable.project.workspace.type === "CLIENT"
                            ? "CLIENT_VISIBLE"
                            : "INTERNAL"
                        }
                      />
                    </Flex>

                    {canSubmit && (
                      <AppButton
                        variant="secondary"
                        size="small"
                        icon={<PlusOutlined />}
                        onClick={() => setUploadVersionOpen(true)}
                      >
                        Submit New Version
                      </AppButton>
                    )}
                  </Flex>

                  <div
                    role="tablist"
                    aria-label="Deliverable Versions"
                    style={{
                      borderBottom: "1px solid var(--of-border)",
                      display: "flex",
                      alignItems: "center",
                      gap: orbitflowSpacing.gutterLg,
                      overflowX: "auto",
                    }}
                  >
                    {versions.map((ver) => {
                      const active = ver.id === activeVersion?.id;
                      const isLatest = ver.id === latestVersion?.id;
                      return (
                        <button
                          key={ver.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setSelectedVersionId(ver.id)}
                          style={{
                            border: "none",
                            background: "transparent",
                            cursor: "pointer",
                            paddingBottom: orbitflowSpacing.gutterSm,
                            borderBottom: active
                              ? "2px solid var(--of-primary)"
                              : "2px solid transparent",
                            color: active
                              ? "var(--of-primary)"
                              : "var(--of-on-surface-secondary)",
                            fontSize:
                              orbitflowTypography.scale.bodyMdMedium.fontSize,
                            fontWeight:
                              orbitflowTypography.scale.bodyMdMedium.fontWeight,
                            whiteSpace: "nowrap",
                          }}
                        >
                          v{ver.versionNumber}
                          {isLatest ? " (Latest)" : ""}
                        </button>
                      );
                    })}
                  </div>
                </Flex>

                {activeVersion && (
                  <Flex vertical gap={orbitflowSpacing.gutterMd}>
                    {!isLatestSelected && (
                      <Flex
                        align="center"
                        gap={8}
                        style={{
                          padding: `${orbitflowSpacing.gutterSm}px ${orbitflowSpacing.gutterMd}px`,
                          borderRadius: orbitflowRadius.sm,
                          backgroundColor: "var(--of-border-subtle)",
                          border: "1px solid var(--of-border)",
                        }}
                      >
                        <LockOutlined
                          style={{ color: "var(--of-on-surface-secondary)" }}
                        />
                        <Text style={{ color: "var(--of-on-surface-secondary)" }}>
                          This version is historical and locked. Upload a new
                          version to make changes.
                        </Text>
                      </Flex>
                    )}

                    <Flex align="center" gap={orbitflowSpacing.gutterSm}>
                      <Avatar
                        src={selectedDeliverable.creator.avatar ?? undefined}
                        size={28}
                        style={{
                          backgroundColor: "var(--of-client-bg)",
                          color: "var(--of-client-fg)",
                          fontSize: 11,
                          fontWeight: 600,
                        }}
                      >
                        {selectedDeliverable.creator.name
                          .slice(0, 2)
                          .toUpperCase()}
                      </Avatar>
                      <Text
                        style={{
                          fontWeight: 500,
                          color: "var(--of-on-surface)",
                        }}
                      >
                        {selectedDeliverable.creator.name}
                      </Text>
                      <Text
                        style={{
                          fontSize: 12,
                          color: "var(--of-on-surface-muted)",
                        }}
                      >
                        Submitted {formatDate(activeVersion.createdAt)} ·{" "}
                        {selectedDeliverable.project.name}
                      </Text>
                    </Flex>

                    <div
                      style={{
                        border: "1px solid var(--of-border)",
                        borderRadius: orbitflowRadius.md,
                        padding: orbitflowSpacing.gutterMd,
                        backgroundColor: "var(--of-surface)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        flexWrap: "wrap",
                        gap: orbitflowSpacing.gutterMd,
                      }}
                    >
                      <Flex align="center" gap={orbitflowSpacing.gutterSm}>
                        <div
                          style={{
                            width: 40,
                            height: 40,
                            borderRadius: orbitflowRadius.sm,
                            backgroundColor: "var(--of-internal-bg)",
                            color: "var(--of-internal-fg)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: 18,
                          }}
                        >
                          <FileTextOutlined />
                        </div>
                        <Flex vertical>
                          <Text
                            style={{
                              fontWeight: 500,
                              color: "var(--of-on-surface)",
                            }}
                          >
                            {activeVersion.fileName}
                          </Text>
                          <Text
                            style={{
                              fontSize: 12,
                              color: "var(--of-on-surface-muted)",
                            }}
                          >
                            Version v{activeVersion.versionNumber}
                          </Text>
                        </Flex>
                      </Flex>

                      <Flex gap={orbitflowSpacing.gutterSm}>
                        <a
                          href={activeVersion.fileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <AppButton variant="secondary" size="small">
                            Preview
                          </AppButton>
                        </a>
                        <a
                          href={activeVersion.fileUrl}
                          download={activeVersion.fileName}
                        >
                          <AppButton variant="secondary" size="small">
                            Download
                          </AppButton>
                        </a>
                      </Flex>
                    </div>

                    {(activeVersion.changeNote ||
                      selectedDeliverable.description) && (
                      <Flex vertical gap={4}>
                        <Text
                          style={{
                            fontSize: 12,
                            color: "var(--of-on-surface-muted)",
                          }}
                        >
                          Submission Notes
                        </Text>
                        <Paragraph
                          style={{
                            margin: 0,
                            color: "var(--of-on-surface-secondary)",
                          }}
                        >
                          {activeVersion.changeNote ||
                            selectedDeliverable.description}
                        </Paragraph>
                      </Flex>
                    )}

                    {activeVersion.approvals.length > 0 && (
                      <Flex vertical gap={orbitflowSpacing.gutterSm}>
                        {activeVersion.approvals.map((approval) => (
                          <div
                            key={approval.id}
                            style={{
                              border: "1px solid var(--of-border)",
                              borderRadius: orbitflowRadius.md,
                              padding: orbitflowSpacing.gutterMd,
                              backgroundColor: "var(--of-surface)",
                            }}
                          >
                            <Flex
                              justify="space-between"
                              align="center"
                              style={{ marginBottom: 6 }}
                            >
                              <Text
                                style={{
                                  fontWeight: 500,
                                  color: "var(--of-on-surface)",
                                }}
                              >
                                {approval.reviewer.name} ·{" "}
                                {formatDate(approval.reviewedAt)}
                              </Text>
                              <StatusBadge status={approval.status} />
                            </Flex>
                            {approval.feedback && (
                              <Text
                                style={{
                                  color: "var(--of-on-surface-secondary)",
                                }}
                              >
                                {approval.feedback}
                              </Text>
                            )}
                          </div>
                        ))}
                      </Flex>
                    )}

                    {canReview && isReviewable && (
                      <Flex
                        justify="space-between"
                        align="center"
                        wrap="wrap"
                        gap={orbitflowSpacing.gutterSm}
                        style={{
                          paddingTop: orbitflowSpacing.gutterMd,
                          borderTop: "1px solid var(--of-border-subtle)",
                        }}
                      >
                        <Text
                          style={{
                            fontSize: 12,
                            color: "var(--of-on-surface-muted)",
                          }}
                        >
                          Awaiting client approval decision
                        </Text>
                        <Flex gap={orbitflowSpacing.gutterSm}>
                          <AppButton
                            variant="secondary"
                            onClick={() => setChangesOpen(true)}
                          >
                            Request Changes
                          </AppButton>
                          <AppButton
                            variant="primary"
                            onClick={() => setApproveOpen(true)}
                          >
                            Approve Deliverable
                          </AppButton>
                        </Flex>
                      </Flex>
                    )}
                  </Flex>
                )}
              </Flex>
            </AppCard>
          )}
        </div>
      )}

      <SubmitDeliverableModal
        open={submitOpen}
        onClose={() => setSubmitOpen(false)}
        defaultProjectId={projectId}
      />

      {selectedDeliverable && (
        <UploadVersionModal
          deliverableId={selectedDeliverable.id}
          deliverableTitle={selectedDeliverable.title}
          open={uploadVersionOpen}
          onClose={() => setUploadVersionOpen(false)}
        />
      )}

      {selectedDeliverable && activeVersion && (
        <DeliverableReviewModals
          deliverableId={selectedDeliverable.id}
          deliverableTitle={selectedDeliverable.title}
          versionId={activeVersion.id}
          versionNumber={activeVersion.versionNumber}
          approveOpen={approveOpen}
          changesOpen={changesOpen}
          onCloseApprove={() => setApproveOpen(false)}
          onCloseChanges={() => setChangesOpen(false)}
        />
      )}
    </Flex>
  );
}
