"use client";

import {
  CheckCircleOutlined,
  EditOutlined,
  FileTextOutlined,
  SaveOutlined,
  SendOutlined,
  ThunderboltOutlined,
} from "@ant-design/icons";
import { Alert, App, Flex, Input, Space, Tag, Typography } from "antd";
import Link from "next/link";
import { useState } from "react";
import {
  AppButton,
  AppCard,
  ConfirmModal,
  EmptyState,
  LoadingSkeleton,
} from "@/components/ui";
import { useMe } from "@/features/auth/hooks/use-auth";
import { useMyOrganizationsQuery } from "@/features/organizations/hooks/use-organizations";
import { isOrgAdminRole } from "@/features/organizations/utils/roles";
import { parseApiError } from "@/lib/api/client";
import { orbitflowRadius, orbitflowSpacing } from "@/theme/tokens";
import {
  useApproveAndSendWeeklyReportMutation,
  useGenerateWeeklyReportDraftMutation,
  useUpdateWeeklyReportMutation,
  useWeeklyReportsQuery,
} from "../hooks/use-ai";
import type { WeeklyProgressReport } from "../types/ai.types";

const { Paragraph, Text, Title } = Typography;
const { TextArea } = Input;

interface ProjectWeeklyReportsSectionProps {
  projectId: string;
  organizationId: string | null;
}

function linesToArray(text: string): string[] {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

function arrayToLines(items: string[] | undefined): string {
  return Array.isArray(items) ? items.join("\n") : "";
}

function formatShortDate(iso: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  return parsed.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function ProjectWeeklyReportsSection({
  projectId,
  organizationId,
}: ProjectWeeklyReportsSectionProps) {
  const { message } = App.useApp();
  const meQuery = useMe();
  const orgsQuery = useMyOrganizationsQuery();

  const activeOrg = (orgsQuery.data ?? []).find((o) => o.id === organizationId);
  const orgRole = activeOrg?.role ?? null;
  const isSuperAdmin = meQuery.data?.role === "SUPER_ADMIN";
  const canManageReports =
    isSuperAdmin || isOrgAdminRole(orgRole) || orgRole === "PROJECT_MANAGER";
  const isClientRole =
    !isSuperAdmin &&
    (orgRole === "CLIENT_APPROVER" || orgRole === "CLIENT_VIEWER");

  const reportsQuery = useWeeklyReportsQuery(projectId);
  const generateMutation = useGenerateWeeklyReportDraftMutation(projectId);
  const updateMutation = useUpdateWeeklyReportMutation(projectId);
  const approveSendMutation = useApproveAndSendWeeklyReportMutation(projectId);

  const [quotaError, setQuotaError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editSummary, setEditSummary] = useState("");
  const [editCompleted, setEditCompleted] = useState("");
  const [editInProgress, setEditInProgress] = useState("");
  const [editNextSteps, setEditNextSteps] = useState("");
  const [editBlockers, setEditBlockers] = useState("");
  const [confirmSendReport, setConfirmSendReport] =
    useState<WeeklyProgressReport | null>(null);

  const handleGenerateDraft = async () => {
    setQuotaError(null);
    try {
      const res = await generateMutation.mutateAsync({
        projectId,
        periodDays: 7,
      });
      message.success(
        res.data.fromCache
          ? "Weekly draft created from cached client-visible activity."
          : "AI Weekly Progress Report draft generated.",
      );
    } catch (error) {
      const parsed = parseApiError(error);
      if (
        parsed.status === 429 ||
        parsed.payload?.error?.code === "PLAN_QUOTA_EXCEEDED"
      ) {
        setQuotaError(parsed.message);
      } else {
        message.error(parsed.message);
      }
    }
  };

  const startEditing = (report: WeeklyProgressReport) => {
    setEditingId(report.id);
    setEditTitle(report.title);
    setEditSummary(report.summary);
    setEditCompleted(arrayToLines(report.completedHighlights));
    setEditInProgress(arrayToLines(report.inProgressItems));
    setEditNextSteps(arrayToLines(report.nextSteps));
    setEditBlockers(arrayToLines(report.blockersForClient));
  };

  const handleSaveEdit = async (reportId: string) => {
    try {
      await updateMutation.mutateAsync({
        reportId,
        payload: {
          title: editTitle.trim(),
          summary: editSummary.trim(),
          completedHighlights: linesToArray(editCompleted),
          inProgressItems: linesToArray(editInProgress),
          nextSteps: linesToArray(editNextSteps),
          blockersForClient: linesToArray(editBlockers),
        },
      });
      setEditingId(null);
      message.success("Draft updated.");
    } catch (error) {
      message.error(parseApiError(error).message);
    }
  };

  const handleApproveAndSend = async () => {
    if (!confirmSendReport) return;
    try {
      await approveSendMutation.mutateAsync(confirmSendReport.id);
      setConfirmSendReport(null);
      message.success("Weekly report approved and sent to project clients.");
    } catch (error) {
      message.error(parseApiError(error).message);
    }
  };

  const reports = reportsQuery.data ?? [];

  return (
    <AppCard padding="lg">
      <Flex vertical gap={orbitflowSpacing.gutterMd}>
        <Flex justify="space-between" align="center" wrap gap={8}>
          <Flex align="center" gap={8}>
            <FileTextOutlined style={{ color: "var(--of-primary)" }} />
            <div>
              <Title level={5} style={{ margin: 0 }}>
                Weekly Client Progress Reports
              </Title>
              <Text type="secondary" style={{ fontSize: 12 }}>
                {isClientRole
                  ? "Approved weekly status updates shared by your project team."
                  : "AI-drafted from the past 7 days of client-visible work. Drafts stay private until approved and sent."}
              </Text>
            </div>
          </Flex>

          {canManageReports && (
            <AppButton
              type="primary"
              icon={<ThunderboltOutlined />}
              loading={generateMutation.isPending}
              onClick={() => void handleGenerateDraft()}
            >
              Generate Weekly Report Draft
            </AppButton>
          )}
        </Flex>

        {quotaError && (
          <Alert
            type="error"
            showIcon
            title="AI Token Limit Reached"
            description={quotaError}
            action={
              <Link href="/settings/billing">
                <AppButton type="primary" size="small">
                  View Billing &amp; Upgrade
                </AppButton>
              </Link>
            }
          />
        )}

        {reportsQuery.isLoading ? (
          <LoadingSkeleton rows={3} />
        ) : reportsQuery.isError ? (
          <Alert
            type="warning"
            showIcon
            title="Could not load weekly reports"
            description={parseApiError(reportsQuery.error).message}
          />
        ) : reports.length === 0 ? (
          <EmptyState
            title={
              isClientRole
                ? "No weekly reports shared yet"
                : "No weekly progress reports yet"
            }
            description={
              isClientRole
                ? "Approved weekly updates from your project manager will appear here."
                : "Click 'Generate Weekly Report Draft' to summarize the past 7 days of client-visible tasks and deliverables."
            }
          />
        ) : (
          <Flex vertical gap={14}>
            {reports.map((report) => {
              const isEditing = editingId === report.id;
              const isSent = report.status === "SENT";

              return (
                <div
                  key={report.id}
                  style={{
                    padding: orbitflowSpacing.gutterMd,
                    borderRadius: orbitflowRadius.md,
                    backgroundColor: "var(--of-surface)",
                    border: "1px solid var(--of-border)",
                  }}
                >
                  <Flex vertical gap={10}>
                    <Flex justify="space-between" align="flex-start" wrap gap={8}>
                      <div>
                        <Space size={8} wrap>
                          <Text strong style={{ fontSize: 15 }}>
                            {report.title}
                          </Text>
                          {isSent ? (
                            <Tag
                              color="success"
                              icon={<CheckCircleOutlined />}
                              style={{ marginInlineEnd: 0 }}
                            >
                              SENT TO CLIENT
                            </Tag>
                          ) : (
                            <Tag color="warning" style={{ marginInlineEnd: 0 }}>
                              DRAFT — Not sent to client
                            </Tag>
                          )}
                        </Space>
                        <Text
                          type="secondary"
                          style={{ fontSize: 12, display: "block", marginTop: 4 }}
                        >
                          Period: {formatShortDate(report.periodStart)} –{" "}
                          {formatShortDate(report.periodEnd)}
                          {isSent && report.sentAt
                            ? ` • Sent ${formatShortDate(report.sentAt)}`
                            : ""}
                        </Text>
                      </div>

                      {canManageReports && !isSent && !isEditing && (
                        <Space size={8}>
                          <AppButton
                            size="small"
                            icon={<EditOutlined />}
                            onClick={() => startEditing(report)}
                          >
                            Edit Draft
                          </AppButton>
                          <AppButton
                            type="primary"
                            size="small"
                            icon={<SendOutlined />}
                            onClick={() => setConfirmSendReport(report)}
                          >
                            Approve &amp; Send to Client
                          </AppButton>
                        </Space>
                      )}
                    </Flex>

                    {isEditing ? (
                      <Flex vertical gap={10}>
                        <div>
                          <Text strong style={{ fontSize: 12 }}>
                            Title
                          </Text>
                          <Input
                            value={editTitle}
                            onChange={(e) => setEditTitle(e.target.value)}
                          />
                        </div>
                        <div>
                          <Text strong style={{ fontSize: 12 }}>
                            Executive Summary
                          </Text>
                          <TextArea
                            rows={3}
                            value={editSummary}
                            onChange={(e) => setEditSummary(e.target.value)}
                          />
                        </div>
                        <div>
                          <Text strong style={{ fontSize: 12 }}>
                            Completed Highlights (one per line)
                          </Text>
                          <TextArea
                            rows={3}
                            value={editCompleted}
                            onChange={(e) => setEditCompleted(e.target.value)}
                          />
                        </div>
                        <div>
                          <Text strong style={{ fontSize: 12 }}>
                            In Progress (one per line)
                          </Text>
                          <TextArea
                            rows={3}
                            value={editInProgress}
                            onChange={(e) => setEditInProgress(e.target.value)}
                          />
                        </div>
                        <div>
                          <Text strong style={{ fontSize: 12 }}>
                            Next Steps (one per line)
                          </Text>
                          <TextArea
                            rows={2}
                            value={editNextSteps}
                            onChange={(e) => setEditNextSteps(e.target.value)}
                          />
                        </div>
                        <div>
                          <Text strong style={{ fontSize: 12 }}>
                            Client Blockers / Action Needed (one per line)
                          </Text>
                          <TextArea
                            rows={2}
                            value={editBlockers}
                            onChange={(e) => setEditBlockers(e.target.value)}
                          />
                        </div>
                        <Space>
                          <AppButton
                            type="primary"
                            size="small"
                            icon={<SaveOutlined />}
                            loading={updateMutation.isPending}
                            onClick={() => void handleSaveEdit(report.id)}
                          >
                            Save Draft
                          </AppButton>
                          <AppButton
                            size="small"
                            onClick={() => setEditingId(null)}
                          >
                            Cancel
                          </AppButton>
                        </Space>
                      </Flex>
                    ) : (
                      <Flex vertical gap={8}>
                        <Paragraph style={{ margin: 0, fontSize: 13 }}>
                          {report.summary}
                        </Paragraph>

                        {report.completedHighlights.length > 0 && (
                          <div>
                            <Text strong style={{ fontSize: 12 }}>
                              Completed Highlights
                            </Text>
                            <ul style={{ margin: "4px 0 0 18px", fontSize: 13 }}>
                              {report.completedHighlights.map((item, idx) => (
                                <li key={`${report.id}-done-${idx}`}>{item}</li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {report.inProgressItems.length > 0 && (
                          <div>
                            <Text strong style={{ fontSize: 12 }}>
                              In Progress
                            </Text>
                            <ul style={{ margin: "4px 0 0 18px", fontSize: 13 }}>
                              {report.inProgressItems.map((item, idx) => (
                                <li key={`${report.id}-prog-${idx}`}>{item}</li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {report.nextSteps.length > 0 && (
                          <div>
                            <Text strong style={{ fontSize: 12 }}>
                              Next Steps
                            </Text>
                            <ul style={{ margin: "4px 0 0 18px", fontSize: 13 }}>
                              {report.nextSteps.map((item, idx) => (
                                <li key={`${report.id}-next-${idx}`}>{item}</li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {report.blockersForClient.length > 0 && (
                          <div>
                            <Text
                              strong
                              style={{ fontSize: 12, color: "var(--of-warning)" }}
                            >
                              Blockers / Client Input Needed
                            </Text>
                            <ul style={{ margin: "4px 0 0 18px", fontSize: 13 }}>
                              {report.blockersForClient.map((item, idx) => (
                                <li key={`${report.id}-blk-${idx}`}>{item}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </Flex>
                    )}
                  </Flex>
                </div>
              );
            })}
          </Flex>
        )}
      </Flex>

      <ConfirmModal
        open={Boolean(confirmSendReport)}
        title="Approve & Send Weekly Report to Client?"
        description={
          confirmSendReport
            ? `This will mark "${confirmSendReport.title}" as SENT, make it visible in the client view, and notify project clients.`
            : ""
        }
        confirmLabel="Approve & Send"
        loading={approveSendMutation.isPending}
        onConfirm={() => void handleApproveAndSend()}
        onCancel={() => setConfirmSendReport(null)}
      />
    </AppCard>
  );
}
