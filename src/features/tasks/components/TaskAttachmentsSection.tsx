"use client";

import {
  DeleteOutlined,
  DownloadOutlined,
  FileOutlined,
  InboxOutlined,
  PaperClipOutlined,
} from "@ant-design/icons";
import { Button, Flex, Space, Typography, Upload } from "antd";
import type { RcFile } from "antd/es/upload";
import { useState } from "react";
import {
  AppCard,
  ConfirmModal,
  EmptyState,
  LoadingSkeleton,
  StatusBadge,
} from "@/components/ui";
import { isClientRole } from "@/constants/routes";
import { useMe } from "@/features/auth/hooks/use-auth";
import { useMyOrganizationsQuery } from "@/features/organizations/hooks/use-organizations";
import { selectActiveOrgId, useAppSelector } from "@/store";
import { orbitflowRadius, orbitflowSpacing } from "@/theme/tokens";
import {
  useDeleteAttachment,
  useTaskAttachments,
  useUploadTaskAttachment,
} from "../hooks";
import type { TaskAttachment } from "../types/tasks.types";

const { Text } = Typography;
const { Dragger } = Upload;

const MANAGER_ROLES = new Set(["ORG_ADMIN", "PROJECT_MANAGER", "SUPER_ADMIN"]);

function formatBytes(bytes: number | null): string {
  if (!bytes || bytes <= 0) return "Unknown size";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function isImageMime(mimeType: string): boolean {
  return mimeType.startsWith("image/");
}

export function TaskAttachmentsSection({ taskId }: { taskId: string }) {
  const activeOrgId = useAppSelector(selectActiveOrgId);
  const meQuery = useMe();
  const orgsQuery = useMyOrganizationsQuery();

  const currentUserId = meQuery.data?.id;
  const activeOrg = (orgsQuery.data ?? []).find((o) => o.id === activeOrgId);
  const effectiveRole =
    activeOrg?.role ?? meQuery.data?.role;
  const isClient = isClientRole(effectiveRole);
  const isManager = effectiveRole ? MANAGER_ROLES.has(effectiveRole) : false;

  const attachmentsQuery = useTaskAttachments(taskId);
  const uploadMutation = useUploadTaskAttachment(taskId);
  const deleteMutation = useDeleteAttachment(taskId);

  const [deleteTarget, setDeleteTarget] = useState<TaskAttachment | null>(null);
  const attachments = attachmentsQuery.data ?? [];

  const handleUpload = async (file: RcFile) => {
    await uploadMutation.mutateAsync(file);
    return false;
  };

  return (
    <AppCard padding="lg">
      <Flex vertical gap={orbitflowSpacing.gutterMd}>
        <Space size={8}>
          <PaperClipOutlined style={{ color: "var(--of-primary)" }} />
          <Text strong style={{ fontSize: 15 }}>
            Attachments ({attachments.length})
          </Text>
        </Space>

        {!isClient ? (
          <Dragger
            multiple={false}
            showUploadList={false}
            disabled={uploadMutation.isPending}
            beforeUpload={(file) => {
              void handleUpload(file);
              return Upload.LIST_IGNORE;
            }}
            style={{
              backgroundColor: "var(--of-surface)",
              borderColor: "var(--of-border)",
              borderRadius: orbitflowRadius.md,
            }}
          >
            <p className="ant-upload-drag-icon">
              <InboxOutlined style={{ color: "var(--of-primary)" }} />
            </p>
            <p
              className="ant-upload-text"
              style={{ color: "var(--of-on-surface)", fontSize: 13 }}
            >
              {uploadMutation.isPending
                ? "Uploading file to Cloudinary..."
                : "Click or drag a file here to attach"}
            </p>
            <p
              className="ant-upload-hint"
              style={{ color: "var(--of-on-surface-muted)", fontSize: 12 }}
            >
              Supports images, PDFs, and project documents.
            </p>
          </Dragger>
        ) : null}

        {attachmentsQuery.isLoading ? (
          <LoadingSkeleton rows={2} />
        ) : attachments.length === 0 ? (
          <EmptyState
            title="No attachments"
            description="Upload files or reference assets for this task."
          />
        ) : (
          <Flex vertical gap={8}>
            {attachments.map((item) => {
              const canDelete =
                item.uploadedBy === currentUserId || isManager;
              const visibilityStatus = item.commentId
                ? "CLIENT_VISIBLE"
                : "INTERNAL";

              return (
                <Flex
                  key={item.id}
                  justify="space-between"
                  align="center"
                  gap={12}
                  wrap
                  style={{
                    padding: "10px 12px",
                    borderRadius: orbitflowRadius.md,
                    border: "1px solid var(--of-border)",
                    backgroundColor: "var(--of-surface)",
                  }}
                >
                  <Space size={10} style={{ minWidth: 0 }}>
                    {isImageMime(item.mimeType) ? (
                      <img
                        src={item.fileUrl}
                        alt={item.fileName}
                        style={{
                          width: 36,
                          height: 36,
                          objectFit: "cover",
                          borderRadius: orbitflowRadius.sm,
                          border: "1px solid var(--of-border)",
                        }}
                      />
                    ) : (
                      <FileOutlined
                        style={{ fontSize: 20, color: "var(--of-primary)" }}
                      />
                    )}
                    <Flex vertical gap={2} style={{ minWidth: 0 }}>
                      <a
                        href={item.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          fontSize: 13,
                          fontWeight: 500,
                          color: "var(--of-on-surface)",
                        }}
                      >
                        {item.fileName}
                      </a>
                      <Space size={8} wrap>
                        <Text type="secondary" style={{ fontSize: 11 }}>
                          {formatBytes(item.size)}
                        </Text>
                        <Text type="secondary" style={{ fontSize: 11 }}>
                          by {item.uploader.name}
                        </Text>
                        <StatusBadge
                          status={visibilityStatus}
                          label={
                            visibilityStatus === "CLIENT_VISIBLE"
                              ? "Shared"
                              : "Internal"
                          }
                        />
                      </Space>
                    </Flex>
                  </Space>

                  <Space size={4}>
                    <a
                      href={item.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Button
                        size="small"
                        type="text"
                        icon={<DownloadOutlined />}
                        aria-label="Download attachment"
                      />
                    </a>
                    {canDelete ? (
                      <Button
                        size="small"
                        type="text"
                        danger
                        icon={<DeleteOutlined />}
                        aria-label="Delete attachment"
                        onClick={() => setDeleteTarget(item)}
                      />
                    ) : null}
                  </Space>
                </Flex>
              );
            })}
          </Flex>
        )}
      </Flex>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete attachment?"
        description={`Remove "${deleteTarget?.fileName ?? "this file"}" from the task?`}
        confirmLabel="Delete"
        destructive
        loading={deleteMutation.isPending}
        onConfirm={async () => {
          if (!deleteTarget) return;
          await deleteMutation.mutateAsync(deleteTarget.id);
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </AppCard>
  );
}
