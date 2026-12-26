"use client";

import { Alert, Col, Flex, Row, Segmented, Typography } from "antd";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AppCard, EmptyState, LoadingSkeleton } from "@/components/ui";
import { parseApiError } from "@/lib/api/client";
import { orbitflowRadius, orbitflowSpacing } from "@/theme/tokens";
import type {
  AnalyticsApprovalTimeData,
  AnalyticsOverviewData,
  AnalyticsRange,
  AnalyticsWorkloadItem,
} from "../types/analytics.types";

const { Title, Text } = Typography;

interface AnalyticsChartsSectionProps {
  range: AnalyticsRange;
  onRangeChange: (next: AnalyticsRange) => void;
  overview?: AnalyticsOverviewData;
  overviewLoading: boolean;
  overviewError: unknown;
  workload: AnalyticsWorkloadItem[];
  workloadLoading: boolean;
  workloadError: unknown;
  approvalTime?: AnalyticsApprovalTimeData;
  approvalLoading: boolean;
  approvalError: unknown;
}

const tooltipStyle = {
  backgroundColor: "var(--of-surface-card)",
  border: "1px solid var(--of-border)",
  borderRadius: orbitflowRadius.md,
  color: "var(--of-on-surface)",
  fontSize: 12,
};

function formatEnumLabel(value: string): string {
  return value.replace(/_/g, " ");
}

export function AnalyticsChartsSection({
  range,
  onRangeChange,
  overview,
  overviewLoading,
  overviewError,
  workload,
  workloadLoading,
  workloadError,
  approvalTime,
  approvalLoading,
  approvalError,
}: AnalyticsChartsSectionProps) {
  const statusData = (overview?.statusBreakdown ?? []).map((item) => ({
    name: formatEnumLabel(item.status),
    count: item.count,
  }));

  const priorityData = (overview?.priorityBreakdown ?? []).map((item) => ({
    name: formatEnumLabel(item.priority),
    count: item.count,
  }));

  const hasTaskData =
    statusData.some((d) => d.count > 0) ||
    priorityData.some((d) => d.count > 0);
  const hasWorkloadData = workload.some((m) => m.totalAssigned > 0);
  const hasApprovalData = (approvalTime?.trends.length ?? 0) > 0;

  return (
    <Flex vertical gap={orbitflowSpacing.gutterMd}>
      <Flex justify="space-between" align="center" wrap gap={8}>
        <div>
          <Title
            level={5}
            style={{ margin: 0, color: "var(--of-on-surface)" }}
          >
            Workspace Analytics
          </Title>
          <Text type="secondary" style={{ fontSize: 12 }}>
            Live task status, team workload, and deliverable review turnaround.
          </Text>
        </div>
        <Segmented<AnalyticsRange>
          size="small"
          value={range}
          onChange={onRangeChange}
          options={[
            { label: "7D", value: "7d" },
            { label: "30D", value: "30d" },
            { label: "90D", value: "90d" },
            { label: "All", value: "all" },
          ]}
        />
      </Flex>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={12}>
          <AppCard padding="lg" style={{ height: "100%" }}>
            <Flex vertical gap={12}>
              <Title
                level={5}
                style={{ margin: 0, color: "var(--of-on-surface)" }}
              >
                Task Status Breakdown
              </Title>
              {overviewLoading ? (
                <LoadingSkeleton rows={5} />
              ) : overviewError ? (
                <Alert
                  type="error"
                  showIcon
                  title="Failed to load task analytics"
                  description={parseApiError(overviewError).message}
                />
              ) : !hasTaskData ? (
                <EmptyState
                  title="No tasks in this range"
                  description="Create tasks in a project to view status and priority distributions."
                />
              ) : (
                <div style={{ width: "100%", height: 260 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={statusData}
                      margin={{ top: 8, right: 12, left: -12, bottom: 8 }}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="var(--of-border-subtle)"
                      />
                      <XAxis
                        dataKey="name"
                        tick={{
                          fill: "var(--of-on-surface-muted)",
                          fontSize: 11,
                        }}
                      />
                      <YAxis
                        allowDecimals={false}
                        tick={{
                          fill: "var(--of-on-surface-muted)",
                          fontSize: 11,
                        }}
                      />
                      <Tooltip contentStyle={tooltipStyle} />
                      <Bar
                        dataKey="count"
                        name="Tasks"
                        fill="var(--of-primary)"
                        radius={[4, 4, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </Flex>
          </AppCard>
        </Col>

        <Col xs={24} lg={12}>
          <AppCard padding="lg" style={{ height: "100%" }}>
            <Flex vertical gap={12}>
              <Title
                level={5}
                style={{ margin: 0, color: "var(--of-on-surface)" }}
              >
                Task Priority Distribution
              </Title>
              {overviewLoading ? (
                <LoadingSkeleton rows={5} />
              ) : overviewError ? (
                <Alert
                  type="error"
                  showIcon
                  title="Failed to load priority analytics"
                  description={parseApiError(overviewError).message}
                />
              ) : !hasTaskData ? (
                <EmptyState
                  title="No priority data yet"
                  description="Task priorities will appear here once tasks are created."
                />
              ) : (
                <div style={{ width: "100%", height: 260 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={priorityData}
                      margin={{ top: 8, right: 12, left: -12, bottom: 8 }}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="var(--of-border-subtle)"
                      />
                      <XAxis
                        dataKey="name"
                        tick={{
                          fill: "var(--of-on-surface-muted)",
                          fontSize: 11,
                        }}
                      />
                      <YAxis
                        allowDecimals={false}
                        tick={{
                          fill: "var(--of-on-surface-muted)",
                          fontSize: 11,
                        }}
                      />
                      <Tooltip contentStyle={tooltipStyle} />
                      <Bar
                        dataKey="count"
                        name="Tasks"
                        fill="var(--of-client-alt-fg)"
                        radius={[4, 4, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </Flex>
          </AppCard>
        </Col>

        <Col xs={24} lg={12}>
          <AppCard padding="lg" style={{ height: "100%" }}>
            <Flex vertical gap={12}>
              <Title
                level={5}
                style={{ margin: 0, color: "var(--of-on-surface)" }}
              >
                Team Workload Distribution
              </Title>
              {workloadLoading ? (
                <LoadingSkeleton rows={5} />
              ) : workloadError ? (
                <Alert
                  type="error"
                  showIcon
                  title="Failed to load workload"
                  description={parseApiError(workloadError).message}
                />
              ) : !hasWorkloadData ? (
                <EmptyState
                  title="No assigned tasks yet"
                  description="Assign tasks to team members to visualize workload balance."
                />
              ) : (
                <div style={{ width: "100%", height: 280 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={workload}
                      margin={{ top: 8, right: 12, left: -12, bottom: 8 }}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="var(--of-border-subtle)"
                      />
                      <XAxis
                        dataKey="name"
                        tick={{
                          fill: "var(--of-on-surface-muted)",
                          fontSize: 11,
                        }}
                      />
                      <YAxis
                        allowDecimals={false}
                        tick={{
                          fill: "var(--of-on-surface-muted)",
                          fontSize: 11,
                        }}
                      />
                      <Tooltip contentStyle={tooltipStyle} />
                      <Legend wrapperStyle={{ fontSize: 11 }} />
                      <Bar
                        dataKey="inProgress"
                        name="In Progress"
                        stackId="workload"
                        fill="var(--of-primary)"
                      />
                      <Bar
                        dataKey="inReview"
                        name="In Review"
                        stackId="workload"
                        fill="var(--of-warning-fg)"
                      />
                      <Bar
                        dataKey="completed"
                        name="Completed"
                        stackId="workload"
                        fill="var(--of-client-fg)"
                      />
                      <Bar
                        dataKey="overdue"
                        name="Overdue"
                        stackId="workload"
                        fill="var(--of-error-fg)"
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </Flex>
          </AppCard>
        </Col>

        <Col xs={24} lg={12}>
          <AppCard padding="lg" style={{ height: "100%" }}>
            <Flex vertical gap={12}>
              <Flex justify="space-between" align="center" wrap gap={8}>
                <Title
                  level={5}
                  style={{ margin: 0, color: "var(--of-on-surface)" }}
                >
                  Deliverable Approval Turnaround
                </Title>
                {approvalTime ? (
                  <Text type="secondary" style={{ fontSize: 12 }}>
                    Avg: {approvalTime.averageTurnaroundHours}h (
                    {approvalTime.approvedCount} approved ·{" "}
                    {approvalTime.changesRequestedCount} changes)
                  </Text>
                ) : null}
              </Flex>
              {approvalLoading ? (
                <LoadingSkeleton rows={5} />
              ) : approvalError ? (
                <Alert
                  type="error"
                  showIcon
                  title="Failed to load approval analytics"
                  description={parseApiError(approvalError).message}
                />
              ) : !hasApprovalData ? (
                <EmptyState
                  title="No deliverable reviews yet"
                  description="Approval turnaround trends will appear once deliverables are reviewed."
                />
              ) : (
                <div style={{ width: "100%", height: 280 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={approvalTime?.trends ?? []}
                      margin={{ top: 8, right: 12, left: -12, bottom: 8 }}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="var(--of-border-subtle)"
                      />
                      <XAxis
                        dataKey="date"
                        tick={{
                          fill: "var(--of-on-surface-muted)",
                          fontSize: 11,
                        }}
                      />
                      <YAxis
                        tick={{
                          fill: "var(--of-on-surface-muted)",
                          fontSize: 11,
                        }}
                      />
                      <Tooltip contentStyle={tooltipStyle} />
                      <Legend wrapperStyle={{ fontSize: 11 }} />
                      <Area
                        type="monotone"
                        dataKey="avgHours"
                        name="Avg Turnaround (hrs)"
                        stroke="var(--of-primary)"
                        fill="var(--of-primary)"
                        fillOpacity={0.18}
                      />
                      <Area
                        type="monotone"
                        dataKey="approved"
                        name="Approved"
                        stroke="var(--of-client-fg)"
                        fill="var(--of-client-fg)"
                        fillOpacity={0.12}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}
            </Flex>
          </AppCard>
        </Col>
      </Row>
    </Flex>
  );
}
