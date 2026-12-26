"use client";

import {
  DeleteOutlined,
  EditOutlined,
  EyeInvisibleOutlined,
  EyeOutlined,
  MessageOutlined,
  SendOutlined,
} from "@ant-design/icons";
import {
  Avatar,
  Button,
  Flex,
  Input,
  Segmented,
  Space,
  Tag,
  Typography,
} from "antd";
import { useEffect, useMemo, useState } from "react";
import {
  AppButton,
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
  useCreateComment,
  useDeleteComment,
  useProjectMembersForMention,
  useTaskComments,
  useToggleCommentVisibility,
  useUpdateComment,
} from "../hooks";
import type { CommentVisibility, TaskComment } from "../types/tasks.types";

const { Text, Paragraph } = Typography;
const { TextArea } = Input;

const MANAGER_ROLES = new Set(["ORG_ADMIN", "PROJECT_MANAGER", "SUPER_ADMIN"]);

function formatCommentTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0]?.[0] ?? ""}${parts[1]?.[0] ?? ""}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

interface TaskCommentsSectionProps {
  taskId: string;
  projectId: string;
}

export function TaskCommentsSection({
  taskId,
  projectId,
}: TaskCommentsSectionProps) {
  const activeOrgId = useAppSelector(selectActiveOrgId);
  const meQuery = useMe();
  const orgsQuery = useMyOrganizationsQuery();

  const currentUserId = meQuery.data?.id;
  const activeOrg = (orgsQuery.data ?? []).find((o) => o.id === activeOrgId);
  const effectiveRole =
    activeOrg?.role ?? meQuery.data?.role;
  const isClient = isClientRole(effectiveRole);
  const isManager = effectiveRole ? MANAGER_ROLES.has(effectiveRole) : false;

  const [page, setPage] = useState(1);
  const [loadedComments, setLoadedComments] = useState<TaskComment[]>([]);

  const commentsQuery = useTaskComments(taskId, page, 50);
  const membersQuery = useProjectMembersForMention(projectId);
  const commentsMeta = commentsQuery.data?.meta;

  useEffect(() => {
    setPage(1);
    setLoadedComments([]);
  }, [taskId]);

  useEffect(() => {
    const pageRows = commentsQuery.data?.data;
    if (!pageRows) return;
    if (page === 1) {
      setLoadedComments(pageRows);
      return;
    }
    setLoadedComments((prev) => {
      const map = new Map(prev.map((item) => [item.id, item]));
      for (const item of pageRows) {
        map.set(item.id, item);
      }
      return Array.from(map.values());
    });
  }, [commentsQuery.data, page]);

  const createMutation = useCreateComment(taskId);
  const updateMutation = useUpdateComment(taskId);
  const toggleVisibilityMutation = useToggleCommentVisibility(taskId);
  const deleteMutation = useDeleteComment(taskId);

  const [content, setContent] = useState("");
  const [visibility, setVisibility] = useState<CommentVisibility>("INTERNAL");
  const [replyTo, setReplyTo] = useState<TaskComment | null>(null);
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
  const [editingContent, setEditingContent] = useState("");
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  const mentionMatch = useMemo(() => {
    const match = /(?:^|\s)@([a-zA-Z0-9._-]*)$/.exec(content);
    return match ? match[1].toLowerCase() : null;
  }, [content]);

  const mentionCandidates = useMemo(() => {
    if (mentionMatch === null) return [];
    const members = membersQuery.data ?? [];
    return members
      .filter((member) => {
        if (!mentionMatch) return true;
        return (
          member.user.name.toLowerCase().includes(mentionMatch) ||
          member.user.email.toLowerCase().includes(mentionMatch)
        );
      })
      .slice(0, 5);
  }, [mentionMatch, membersQuery.data]);

  const handleInsertMention = (name: string) => {
    const replaced = content.replace(
      /(^|\s)@([a-zA-Z0-9._-]*)$/,
      `$1@${name} `,
    );
    setContent(replaced);
  };

  const comments = useMemo(() => {
    return isClient
      ? loadedComments.filter((c) => c.visibility === "CLIENT_VISIBLE")
      : loadedComments;
  }, [loadedComments, isClient]);

  const { topLevel, repliesByParent } = useMemo(() => {
    const roots: TaskComment[] = [];
    const replyMap = new Map<string, TaskComment[]>();

    for (const item of comments) {
      if (item.parentId) {
        const list = replyMap.get(item.parentId) ?? [];
        list.push(item);
        replyMap.set(item.parentId, list);
      } else {
        roots.push(item);
      }
    }
    return { topLevel: roots, repliesByParent: replyMap };
  }, [comments]);

  const handleSubmit = async () => {
    const trimmed = content.trim();
    if (!trimmed) return;

    await createMutation.mutateAsync({
      content: trimmed,
      parentId: replyTo?.id,
      visibility: isClient ? "CLIENT_VISIBLE" : visibility,
    });
    setContent("");
    setReplyTo(null);
  };

  const handleSaveEdit = async (commentId: string) => {
    const trimmed = editingContent.trim();
    if (!trimmed) return;
    await updateMutation.mutateAsync({ commentId, content: trimmed });
    setEditingCommentId(null);
    setEditingContent("");
  };

  const renderCommentItem = (item: TaskComment, isReply = false) => {
    const canModify = item.userId === currentUserId || isManager;
    const isEditing = editingCommentId === item.id;

    return (
      <div
        key={item.id}
        style={{
          marginLeft: isReply ? 28 : 0,
          padding: 12,
          borderRadius: orbitflowRadius.md,
          border: "1px solid var(--of-border)",
          backgroundColor: isReply
            ? "var(--of-surface)"
            : "var(--of-surface-card)",
        }}
      >
        <Flex justify="space-between" align="start" gap={8} wrap>
          <Space size={8}>
            <Avatar
              size={28}
              src={item.author.avatar ?? undefined}
              style={{
                backgroundColor: "var(--of-primary)",
                color: "var(--of-on-primary)",
                fontSize: 11,
                fontWeight: 600,
              }}
            >
              {getInitials(item.author.name)}
            </Avatar>
            <Flex vertical gap={0}>
              <Space size={6} wrap>
                <Text strong style={{ fontSize: 13 }}>
                  {item.author.name}
                </Text>
                <Text type="secondary" style={{ fontSize: 11 }}>
                  {formatCommentTime(item.createdAt)}
                </Text>
                {item.editedAt ? (
                  <Text type="secondary" style={{ fontSize: 11 }}>
                    (edited)
                  </Text>
                ) : null}
              </Space>
            </Flex>
          </Space>

          <Space size={4} wrap>
            <StatusBadge
              status={item.visibility}
              label={
                item.visibility === "CLIENT_VISIBLE"
                  ? "Client Visible"
                  : "Internal"
              }
            />
            {isManager ? (
              <Button
                size="small"
                type="text"
                icon={
                  item.visibility === "INTERNAL" ? (
                    <EyeOutlined />
                  ) : (
                    <EyeInvisibleOutlined />
                  )
                }
                title={
                  item.visibility === "INTERNAL"
                    ? "Make client visible"
                    : "Make internal only"
                }
                loading={toggleVisibilityMutation.isPending}
                onClick={() =>
                  void toggleVisibilityMutation.mutateAsync({
                    commentId: item.id,
                    visibility:
                      item.visibility === "INTERNAL"
                        ? "CLIENT_VISIBLE"
                        : "INTERNAL",
                  })
                }
              />
            ) : null}
            {!isReply ? (
              <Button
                size="small"
                type="text"
                onClick={() => setReplyTo(item)}
              >
                Reply
              </Button>
            ) : null}
            {canModify ? (
              <>
                <Button
                  size="small"
                  type="text"
                  icon={<EditOutlined />}
                  aria-label="Edit comment"
                  onClick={() => {
                    setEditingCommentId(item.id);
                    setEditingContent(item.content);
                  }}
                />
                <Button
                  size="small"
                  type="text"
                  danger
                  icon={<DeleteOutlined />}
                  aria-label="Delete comment"
                  onClick={() => setDeleteTargetId(item.id)}
                />
              </>
            ) : null}
          </Space>
        </Flex>

        {isEditing ? (
          <Flex vertical gap={8} style={{ marginTop: 8 }}>
            <TextArea
              rows={2}
              value={editingContent}
              onChange={(event) => setEditingContent(event.target.value)}
            />
            <Flex justify="end" gap={8}>
              <Button
                size="small"
                onClick={() => {
                  setEditingCommentId(null);
                  setEditingContent("");
                }}
              >
                Cancel
              </Button>
              <AppButton
                size="small"
                variant="primary"
                loading={updateMutation.isPending}
                onClick={() => void handleSaveEdit(item.id)}
              >
                Save
              </AppButton>
            </Flex>
          </Flex>
        ) : (
          <Paragraph
            style={{
              margin: "8px 0 0 0",
              fontSize: 13,
              whiteSpace: "pre-wrap",
              color: "var(--of-on-surface)",
            }}
          >
            {item.content}
          </Paragraph>
        )}
      </div>
    );
  };

  return (
    <AppCard padding="lg">
      <Flex vertical gap={orbitflowSpacing.gutterMd}>
        <Flex justify="space-between" align="center" wrap gap={8}>
          <Space size={8}>
            <MessageOutlined style={{ color: "var(--of-primary)" }} />
            <Text strong style={{ fontSize: 15 }}>
              Comments ({comments.length})
            </Text>
          </Space>
          {!isClient ? (
            <Segmented<CommentVisibility>
              size="small"
              value={visibility}
              onChange={(val) => setVisibility(val)}
              options={[
                { label: "Internal Note", value: "INTERNAL" },
                { label: "Client Visible", value: "CLIENT_VISIBLE" },
              ]}
            />
          ) : null}
        </Flex>

        {commentsQuery.isLoading && loadedComments.length === 0 ? (
          <LoadingSkeleton rows={3} />
        ) : comments.length === 0 ? (
          <EmptyState
            title="No comments yet"
            description="Start the discussion or @mention a project teammate."
          />
        ) : (
          <Flex vertical gap={10}>
            {topLevel.map((root) => {
              const replies = repliesByParent.get(root.id) ?? [];
              return (
                <Flex key={root.id} vertical gap={8}>
                  {renderCommentItem(root)}
                  {replies.map((reply) => renderCommentItem(reply, true))}
                </Flex>
              );
            })}
            {commentsMeta && loadedComments.length < commentsMeta.total ? (
              <Flex justify="center">
                <AppButton
                  size="small"
                  variant="secondary"
                  loading={commentsQuery.isFetching}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Load more ({loadedComments.length} / {commentsMeta.total})
                </AppButton>
              </Flex>
            ) : null}
          </Flex>
        )}

        <Flex vertical gap={8}>
          {replyTo ? (
            <Flex
              justify="space-between"
              align="center"
              style={{
                padding: "6px 10px",
                borderRadius: orbitflowRadius.sm,
                backgroundColor: "var(--of-surface)",
                border: "1px solid var(--of-border)",
              }}
            >
              <Text type="secondary" style={{ fontSize: 12 }}>
                Replying to <strong>{replyTo.author.name}</strong>
              </Text>
              <Button
                size="small"
                type="text"
                onClick={() => setReplyTo(null)}
              >
                Cancel
              </Button>
            </Flex>
          ) : null}

          <TextArea
            rows={3}
            value={content}
            onChange={(event) => setContent(event.target.value)}
            placeholder="Write a comment... Type @ to mention a teammate"
          />

          {mentionCandidates.length > 0 ? (
            <Flex
              wrap
              gap={6}
              align="center"
              style={{
                padding: 8,
                borderRadius: orbitflowRadius.sm,
                border: "1px solid var(--of-border)",
                backgroundColor: "var(--of-surface)",
              }}
            >
              <Text type="secondary" style={{ fontSize: 11 }}>
                Mention:
              </Text>
              {mentionCandidates.map((member) => (
                <Tag
                  key={member.userId}
                  style={{ cursor: "pointer", marginInlineEnd: 0 }}
                  onClick={() => handleInsertMention(member.user.name)}
                >
                  @{member.user.name}
                </Tag>
              ))}
            </Flex>
          ) : null}

          <Flex justify="end">
            <AppButton
              variant="primary"
              icon={<SendOutlined />}
              loading={createMutation.isPending}
              disabled={!content.trim()}
              onClick={() => void handleSubmit()}
            >
              Post Comment
            </AppButton>
          </Flex>
        </Flex>
      </Flex>

      <ConfirmModal
        open={Boolean(deleteTargetId)}
        title="Delete comment?"
        description="This comment will be permanently removed from the task thread."
        confirmLabel="Delete"
        destructive
        loading={deleteMutation.isPending}
        onConfirm={async () => {
          if (!deleteTargetId) return;
          await deleteMutation.mutateAsync(deleteTargetId);
          setDeleteTargetId(null);
        }}
        onCancel={() => setDeleteTargetId(null)}
      />
    </AppCard>
  );
}
