"use client";

import { CheckOutlined, DeleteOutlined } from "@ant-design/icons";
import { Alert, App, Flex, Pagination, Space, Typography } from "antd";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  AppButton,
  AppCard,
  ConfirmModal,
  EmptyState,
  LoadingSkeleton,
  PageHeader,
  StatusBadge,
} from "@/components/ui";
import { isClientRole } from "@/constants/routes";
import { useMyOrganizationsQuery } from "@/features/organizations/hooks/use-organizations";
import { parseApiError } from "@/lib/api/client";
import {
  selectActiveOrgId,
  setUnreadCount,
  useAppDispatch,
  useAppSelector,
} from "@/store";
import {
  orbitflowRadius,
  orbitflowSpacing,
  orbitflowTypography,
} from "@/theme/tokens";
import {
  useDeleteNotificationMutation,
  useMarkAllReadMutation,
  useMarkNotificationReadMutation,
  useNotificationsQuery,
} from "../hooks/use-notifications";
import type { NotificationItem } from "../types/notifications.types";
import { getNotificationHref } from "../utils/notification-href";

const { Text } = Typography;

type FilterTab = "ALL" | "UNREAD";

export function NotificationsCenterView() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const activeOrgId = useAppSelector(selectActiveOrgId);
  const orgs = useMyOrganizationsQuery().data ?? [];
  const isClient = isClientRole(
    (orgs.find((org) => org.id === activeOrgId) ?? orgs[0])?.role,
  );
  const { message } = App.useApp();
  const [filter, setFilter] = useState<FilterTab>("ALL");
  const [page, setPage] = useState(1);
  const [toDelete, setToDelete] = useState<NotificationItem | null>(null);

  const query = useNotificationsQuery({
    isRead: filter === "UNREAD" ? false : undefined,
    page,
    limit: 50,
  });

  const markReadMutation = useMarkNotificationReadMutation();
  const markAllMutation = useMarkAllReadMutation();
  const deleteMutation = useDeleteNotificationMutation();

  const items = query.data?.data ?? [];
  const meta = query.data?.meta;
  const unreadCount = meta?.unreadCount ?? 0;

  useEffect(() => {
    if (typeof query.data?.meta?.unreadCount === "number") {
      dispatch(setUnreadCount(query.data.meta.unreadCount));
    }
  }, [query.data?.meta?.unreadCount, dispatch]);

  const handleMarkAll = async () => {
    try {
      await markAllMutation.mutateAsync();
      message.success("All notifications marked as read");
    } catch (error) {
      message.error(parseApiError(error).message);
    }
  };

  const handleMarkRead = async (id: string) => {
    try {
      await markReadMutation.mutateAsync(id);
    } catch (error) {
      message.error(parseApiError(error).message);
    }
  };

  const handleOpen = (item: NotificationItem, href: string) => {
    if (!item.isRead) void handleMarkRead(item.id);
    router.push(href);
  };

  const handleConfirmDelete = async () => {
    if (!toDelete) return;
    try {
      await deleteMutation.mutateAsync(toDelete.id);
      message.success("Notification removed");
      setToDelete(null);
    } catch (error) {
      message.error(parseApiError(error).message);
    }
  };

  return (
    <Flex vertical gap={orbitflowSpacing.gutterLg}>
      <PageHeader
        title="Notifications"
        subtitle="Stay updated on task assignments, deliverable approvals, and team activity."
        actions={
          <AppButton
            variant="secondary"
            icon={<CheckOutlined />}
            disabled={unreadCount === 0}
            loading={markAllMutation.isPending}
            onClick={() => void handleMarkAll()}
          >
            Mark All Read
          </AppButton>
        }
      />

      <div
        role="tablist"
        aria-label="Filter notifications"
        style={{
          display: "inline-flex",
          alignSelf: "flex-start",
          padding: 4,
          borderRadius: orbitflowRadius.md,
          backgroundColor: "var(--of-surface-card)",
          border: "1px solid var(--of-border)",
          gap: 4,
        }}
      >
        {(["ALL", "UNREAD"] as const).map((tab) => {
          const active = filter === tab;
          return (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setPage(1);
                setFilter(tab);
              }}
              style={{
                padding: "4px 12px",
                borderRadius: orbitflowRadius.sm,
                border: "none",
                cursor: "pointer",
                fontSize: orbitflowTypography.scale.labelSm.fontSize,
                fontWeight: orbitflowTypography.scale.labelSm.fontWeight,
                backgroundColor: active
                  ? "var(--of-internal-bg)"
                  : "transparent",
                color: active
                  ? "var(--of-internal-fg)"
                  : "var(--of-on-surface-secondary)",
              }}
            >
              {tab === "ALL" ? "All" : `Unread (${unreadCount})`}
            </button>
          );
        })}
      </div>

      {query.isLoading ? (
        <LoadingSkeleton variant="table" rows={5} />
      ) : query.isError ? (
        <Alert
          type="error"
          showIcon
          title="Failed to load notifications"
          description={parseApiError(query.error).message}
          action={
            <AppButton
              size="small"
              variant="secondary"
              onClick={() => void query.refetch()}
            >
              Retry
            </AppButton>
          }
        />
      ) : items.length === 0 ? (
        <EmptyState
          title="No notifications"
          description={
            filter === "UNREAD"
              ? "You're all caught up with no unread notifications."
              : "You have no notifications yet."
          }
        />
      ) : (
        <AppCard padding="md" style={{ padding: 0, overflow: "hidden" }}>
          <Space orientation="vertical" size={0} style={{ width: "100%" }}>
            {items.map((item) => {
              const href = getNotificationHref(item, isClient);
              return (
                <Flex
                  key={item.id}
                  justify="space-between"
                  align="center"
                  wrap="wrap"
                  gap={orbitflowSpacing.gutterMd}
                  style={{
                    padding: `${orbitflowSpacing.gutterMd}px ${orbitflowSpacing.gutterLg}px`,
                    borderBottom: "1px solid var(--of-border-subtle)",
                    backgroundColor: item.isRead
                      ? "transparent"
                      : "var(--of-surface)",
                  }}
                >
                  <Flex vertical gap={4} style={{ flex: 1, minWidth: 220 }}>
                    <Flex align="center" gap={8}>
                      {!item.isRead && (
                        <span
                          style={{
                            width: 8,
                            height: 8,
                            borderRadius: orbitflowRadius.full,
                            backgroundColor: "var(--of-primary)",
                            display: "inline-block",
                          }}
                        />
                      )}
                      {href ? (
                        <button
                          type="button"
                          onClick={() => handleOpen(item, href)}
                          style={{
                            padding: 0,
                            border: "none",
                            background: "none",
                            font: "inherit",
                            textAlign: "left",
                            cursor: "pointer",
                            fontWeight: item.isRead ? 500 : 600,
                            color: "var(--of-on-surface)",
                          }}
                        >
                          {item.title}
                        </button>
                      ) : (
                        <Text
                          style={{
                            fontWeight: item.isRead ? 500 : 600,
                            color: "var(--of-on-surface)",
                          }}
                        >
                          {item.title}
                        </Text>
                      )}
                      <StatusBadge status="INTERNAL" label={item.type} />
                    </Flex>
                    <Text style={{ color: "var(--of-on-surface-secondary)" }}>
                      {item.message}
                    </Text>
                    <Text
                      style={{
                        fontSize: 12,
                        color: "var(--of-on-surface-muted)",
                      }}
                    >
                      {new Date(item.createdAt).toLocaleString()}
                    </Text>
                  </Flex>

                  <Flex align="center" gap={orbitflowSpacing.gutterXs}>
                    {href && (
                      <AppButton
                        variant="secondary"
                        size="small"
                        onClick={() => handleOpen(item, href)}
                      >
                        Open
                      </AppButton>
                    )}
                    {!item.isRead && (
                      <AppButton
                        variant="ghost"
                        size="small"
                        onClick={() => void handleMarkRead(item.id)}
                      >
                        Mark Read
                      </AppButton>
                    )}
                    <AppButton
                      variant="ghost"
                      size="small"
                      icon={<DeleteOutlined />}
                      aria-label="Delete notification"
                      onClick={() => setToDelete(item)}
                      style={{ color: "var(--of-error-fg)" }}
                    />
                  </Flex>
                </Flex>
              );
            })}
          </Space>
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

      <ConfirmModal
        open={Boolean(toDelete)}
        title="Delete notification"
        description="Are you sure you want to delete this notification?"
        confirmLabel="Delete"
        destructive
        loading={deleteMutation.isPending}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setToDelete(null)}
      />
    </Flex>
  );
}
