"use client";

import {
  EditOutlined,
  InboxOutlined,
  UserAddOutlined,
} from "@ant-design/icons";
import { useForm } from "@tanstack/react-form";
import {
  Alert,
  App,
  Avatar,
  Flex,
  Input,
  Modal,
  Select,
  Space,
  Typography,
} from "antd";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  AppButton,
  AppCard,
  AvatarStack,
  ConfirmModal,
  EmptyState,
  LoadingSkeleton,
  PageHeader,
  StatusBadge,
} from "@/components/ui";
import { useOrganizationDetailQuery } from "@/features/organizations/hooks/use-organizations";
import { ApiClientError, parseApiError } from "@/lib/api/client";
import {
  selectActiveOrgId,
  setActiveWorkspaceId,
  useAppDispatch,
  useAppSelector,
} from "@/store";
import { orbitflowSpacing } from "@/theme/tokens";
import { useRetryFailed } from "../hooks/use-retry-failed";
import { useCanManageWorkspaces } from "../hooks/use-workspace-access";
import {
  useAssignWorkspaceMemberMutation,
  useRemoveWorkspaceMemberMutation,
  useUpdateWorkspaceMutation,
  useWorkspaceDetailQuery,
} from "../hooks/use-workspaces";
import {
  type WorkspaceFormValues,
  workspaceFormSchema,
} from "../schemas/workspaces.schema";
import type { WorkspaceMember } from "../types/workspaces.types";
import { WorkspaceProjectsCard } from "./WorkspaceProjectsCard";

const { Text, Title } = Typography;

interface WorkspaceDetailViewProps {
  workspaceId: string;
}

export function WorkspaceDetailView({ workspaceId }: WorkspaceDetailViewProps) {
  const dispatch = useAppDispatch();
  const activeOrgId = useAppSelector(selectActiveOrgId);
  const { message } = App.useApp();

  const [editOpen, setEditOpen] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);
  const [archiveConfirmOpen, setArchiveConfirmOpen] = useState(false);
  const [assignOpen, setAssignOpen] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState<string | undefined>(
    undefined,
  );
  const [memberToRemove, setMemberToRemove] = useState<WorkspaceMember | null>(
    null,
  );

  useEffect(() => {
    dispatch(setActiveWorkspaceId(workspaceId));
  }, [dispatch, workspaceId]);

  const workspaceQuery = useWorkspaceDetailQuery(workspaceId);
  const canManage = useCanManageWorkspaces();
  const retryFailed = useRetryFailed();
  const orgDetailQuery = useOrganizationDetailQuery(
    canManage ? activeOrgId : null,
  );

  const updateMutation = useUpdateWorkspaceMutation(workspaceId);
  const assignMemberMutation = useAssignWorkspaceMemberMutation(workspaceId);
  const removeMemberMutation = useRemoveWorkspaceMemberMutation(workspaceId);

  const workspace = workspaceQuery.data;
  const orgMembers = orgDetailQuery.data?.members ?? [];

  const availableMembersToAssign = useMemo(() => {
    const existingIds = new Set(
      (workspace?.members ?? []).map((m) => m.userId),
    );
    return orgMembers
      .filter((m) => !existingIds.has(m.userId))
      .map((m) => ({
        label: `${m.user.name} (${m.user.email})`,
        value: m.userId,
      }));
  }, [orgMembers, workspace?.members]);

  const defaultValues: WorkspaceFormValues = {
    name: workspace?.name ?? "",
    description: workspace?.description ?? "",
    type: workspace?.type ?? "INTERNAL",
    monthlyRetainerHours: String(workspace?.monthlyRetainerHours ?? 40),
  };

  const editForm = useForm({
    defaultValues,
    validators: {
      onSubmit: workspaceFormSchema,
    },
    onSubmit: async ({ value }) => {
      setEditError(null);
      try {
        await updateMutation.mutateAsync({
          name: value.name.trim(),
          description: value.description.trim() || null,
          type: value.type,
          monthlyRetainerHours:
            value.type === "CLIENT" ? Number(value.monthlyRetainerHours) : null,
        });
        message.success("Workspace updated");
        setEditOpen(false);
      } catch (error) {
        setEditError(parseApiError(error).message);
      }
    },
  });

  useEffect(() => {
    if (workspace) {
      editForm.setFieldValue("name", workspace.name);
      editForm.setFieldValue("description", workspace.description ?? "");
      editForm.setFieldValue("type", workspace.type);
      editForm.setFieldValue(
        "monthlyRetainerHours",
        String(workspace.monthlyRetainerHours ?? 40),
      );
    }
  }, [workspace, editForm]);

  const handleToggleArchive = async () => {
    if (!workspace) return;
    try {
      await updateMutation.mutateAsync({
        isArchived: !workspace.isArchived,
      });
      message.success(
        workspace.isArchived ? "Workspace restored" : "Workspace archived",
      );
      setArchiveConfirmOpen(false);
    } catch (error) {
      message.error(parseApiError(error).message);
    }
  };

  const handleAssignMember = async () => {
    if (!selectedUserId) return;
    try {
      await assignMemberMutation.mutateAsync(selectedUserId);
      message.success("Member assigned to workspace");
      setSelectedUserId(undefined);
      setAssignOpen(false);
    } catch (error) {
      message.error(parseApiError(error).message);
    }
  };

  const handleRemoveMember = async () => {
    if (!memberToRemove) return;
    try {
      await removeMemberMutation.mutateAsync(memberToRemove.userId);
      message.success(`${memberToRemove.user.name} removed from workspace`);
      setMemberToRemove(null);
    } catch (error) {
      message.error(parseApiError(error).message);
    }
  };

  if (workspaceQuery.isLoading) {
    return <LoadingSkeleton variant="page" rows={5} />;
  }

  const loadError = workspaceQuery.error;
  const isMissing =
    loadError instanceof ApiClientError &&
    (loadError.status === 403 || loadError.status === 404);

  if (loadError && !workspace && !isMissing) {
    return (
      <Alert
        type="error"
        showIcon
        title="Failed to load workspace"
        description={parseApiError(loadError).message}
        action={
          <AppButton size="small" variant="secondary" onClick={retryFailed}>
            Retry
          </AppButton>
        }
      />
    );
  }

  if (isMissing || !workspace) {
    return (
      <EmptyState
        title="Workspace not found"
        description="You may not have access to this workspace or it may have been removed."
        action={
          <Link href="/workspaces">
            <AppButton variant="primary">Back to Workspaces</AppButton>
          </Link>
        }
      />
    );
  }

  const avatarMembers = workspace.members.map((m) => ({
    id: m.user.id,
    name: m.user.name,
    avatarUrl: m.user.avatar ?? undefined,
  }));

  return (
    <Flex vertical gap={orbitflowSpacing.gutterLg}>
      <PageHeader
        breadcrumb={
          <Flex align="center" gap={orbitflowSpacing.gutterSm}>
            <Link
              href="/workspaces"
              style={{ color: "var(--of-on-surface-muted)" }}
            >
              Workspaces
            </Link>
            <span style={{ color: "var(--of-on-surface-muted)" }}>/</span>
            <span style={{ color: "var(--of-on-surface)" }}>
              {workspace.name}
            </span>
          </Flex>
        }
        title={workspace.name}
        subtitle={workspace.description || "No description provided."}
        actions={
          canManage ? (
            <Space size="small">
              <AppButton
                variant="secondary"
                icon={<EditOutlined />}
                onClick={() => setEditOpen(true)}
              >
                Edit
              </AppButton>
              <AppButton
                variant={workspace.isArchived ? "primary" : "destructive"}
                icon={<InboxOutlined />}
                onClick={() => setArchiveConfirmOpen(true)}
              >
                {workspace.isArchived ? "Restore" : "Archive"}
              </AppButton>
            </Space>
          ) : undefined
        }
      />

      <Flex align="center" gap={orbitflowSpacing.gutterSm} wrap="wrap">
        <StatusBadge status={workspace.type} />
        <StatusBadge status={workspace.isArchived ? "ARCHIVED" : "ACTIVE"} />
        {workspace.type === "CLIENT" && workspace.monthlyRetainerHours ? (
          <StatusBadge
            status="CLIENT_VISIBLE"
            label={`${workspace.monthlyRetainerHours} hrs / mo retainer`}
          />
        ) : null}
      </Flex>

      <div className="of-grid-2">
        <AppCard padding="lg">
          <Flex vertical gap={orbitflowSpacing.gutterMd}>
            <Flex justify="space-between" align="center">
              <Flex align="center" gap={orbitflowSpacing.gutterSm}>
                <Title
                  level={4}
                  style={{ margin: 0, color: "var(--of-on-surface)" }}
                >
                  Members ({workspace.members.length})
                </Title>
                <AvatarStack members={avatarMembers} />
              </Flex>
              {canManage ? (
                <AppButton
                  variant="secondary"
                  size="small"
                  icon={<UserAddOutlined />}
                  onClick={() => setAssignOpen(true)}
                >
                  Assign Member
                </AppButton>
              ) : null}
            </Flex>

            {workspace.members.length === 0 ? (
              <Text style={{ color: "var(--of-on-surface-muted)" }}>
                No members assigned to this workspace yet.
              </Text>
            ) : (
              <Space
                orientation="vertical"
                size={orbitflowSpacing.gutterSm}
                style={{ width: "100%" }}
              >
                {workspace.members.map((member) => (
                  <Flex
                    key={member.id}
                    justify="space-between"
                    align="center"
                    style={{
                      paddingBlock: orbitflowSpacing.gutterXs,
                      borderBottom: "1px solid var(--of-border-subtle)",
                    }}
                  >
                    <Flex align="center" gap={orbitflowSpacing.gutterSm}>
                      <Avatar
                        src={member.user.avatar ?? undefined}
                        size={32}
                        style={{
                          backgroundColor: "var(--of-internal-bg)",
                          color: "var(--of-internal-fg)",
                          fontSize: 12,
                          fontWeight: 600,
                        }}
                      >
                        {member.user.name.slice(0, 2).toUpperCase()}
                      </Avatar>
                      <Flex vertical>
                        <Text
                          style={{
                            fontWeight: 500,
                            color: "var(--of-on-surface)",
                          }}
                        >
                          {member.user.name}
                        </Text>
                        <Text
                          style={{
                            fontSize: 12,
                            color: "var(--of-on-surface-muted)",
                          }}
                        >
                          {member.user.email}
                        </Text>
                      </Flex>
                    </Flex>

                    {canManage ? (
                      <AppButton
                        variant="ghost"
                        size="small"
                        onClick={() => setMemberToRemove(member)}
                        style={{ color: "var(--of-error-fg)" }}
                      >
                        Remove
                      </AppButton>
                    ) : null}
                  </Flex>
                ))}
              </Space>
            )}
          </Flex>
        </AppCard>

        <WorkspaceProjectsCard workspaceId={workspaceId} />
      </div>

      <Modal
        open={editOpen}
        onCancel={() => setEditOpen(false)}
        title="Edit Workspace"
        footer={null}
        centered
        destroyOnHidden
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            e.stopPropagation();
            void editForm.handleSubmit();
          }}
          noValidate
        >
          <Flex
            vertical
            gap={orbitflowSpacing.gutterMd}
            style={{ marginTop: orbitflowSpacing.gutterSm }}
          >
            {editError && (
              <Alert
                type="error"
                showIcon
                title={editError}
                closable
                onClose={() => setEditError(null)}
              />
            )}

            <editForm.Field name="name">
              {(field) => (
                <Flex vertical gap={4}>
                  <label
                    htmlFor="edit-ws-name"
                    style={{
                      fontSize: 14,
                      fontWeight: 500,
                      color: "var(--of-on-surface)",
                    }}
                  >
                    Workspace Name
                  </label>
                  <Input
                    id="edit-ws-name"
                    size="large"
                    value={field.state.value}
                    onChange={(e) => field.handleChange(e.target.value)}
                    onBlur={field.handleBlur}
                    status={
                      field.state.meta.errors.length > 0 ? "error" : undefined
                    }
                  />
                  {field.state.meta.errors[0] && (
                    <Text type="danger" style={{ fontSize: 12 }}>
                      {field.state.meta.errors[0].message}
                    </Text>
                  )}
                </Flex>
              )}
            </editForm.Field>

            <editForm.Field name="description">
              {(field) => (
                <Flex vertical gap={4}>
                  <label
                    htmlFor="edit-ws-desc"
                    style={{
                      fontSize: 14,
                      fontWeight: 500,
                      color: "var(--of-on-surface)",
                    }}
                  >
                    Description
                  </label>
                  <Input.TextArea
                    id="edit-ws-desc"
                    rows={2}
                    value={field.state.value}
                    onChange={(e) => field.handleChange(e.target.value)}
                    onBlur={field.handleBlur}
                  />
                </Flex>
              )}
            </editForm.Field>

            {workspace.type === "CLIENT" && (
              <editForm.Field name="monthlyRetainerHours">
                {(field) => (
                  <Flex vertical gap={4}>
                    <label
                      htmlFor="edit-ws-retainer"
                      style={{
                        fontSize: 14,
                        fontWeight: 500,
                        color: "var(--of-on-surface)",
                      }}
                    >
                      Monthly Retainer Hours
                    </label>
                    <Input
                      id="edit-ws-retainer"
                      type="number"
                      min={1}
                      size="large"
                      value={field.state.value}
                      onChange={(e) => field.handleChange(e.target.value)}
                      onBlur={field.handleBlur}
                      status={
                        field.state.meta.errors.length > 0 ? "error" : undefined
                      }
                    />
                    {field.state.meta.errors[0] && (
                      <Text type="danger" style={{ fontSize: 12 }}>
                        {field.state.meta.errors[0].message}
                      </Text>
                    )}
                  </Flex>
                )}
              </editForm.Field>
            )}

            <Flex justify="end" gap={orbitflowSpacing.gutterSm}>
              <AppButton variant="secondary" onClick={() => setEditOpen(false)}>
                Cancel
              </AppButton>
              <editForm.Subscribe selector={(s) => [s.isSubmitting] as const}>
                {([isSubmitting]) => (
                  <AppButton
                    variant="primary"
                    htmlType="submit"
                    loading={isSubmitting || updateMutation.isPending}
                  >
                    Save Changes
                  </AppButton>
                )}
              </editForm.Subscribe>
            </Flex>
          </Flex>
        </form>
      </Modal>

      <Modal
        open={assignOpen}
        onCancel={() => setAssignOpen(false)}
        title="Assign Member to Workspace"
        footer={null}
        centered
        destroyOnHidden
      >
        <Flex
          vertical
          gap={orbitflowSpacing.gutterMd}
          style={{ marginTop: orbitflowSpacing.gutterSm }}
        >
          <Select
            placeholder="Select an organization member..."
            size="large"
            value={selectedUserId}
            options={availableMembersToAssign}
            onChange={setSelectedUserId}
            notFoundContent="All organization members are already assigned."
          />
          <Flex justify="end" gap={orbitflowSpacing.gutterSm}>
            <AppButton variant="secondary" onClick={() => setAssignOpen(false)}>
              Cancel
            </AppButton>
            <AppButton
              variant="primary"
              disabled={!selectedUserId}
              loading={assignMemberMutation.isPending}
              onClick={() => void handleAssignMember()}
            >
              Assign Member
            </AppButton>
          </Flex>
        </Flex>
      </Modal>

      <ConfirmModal
        open={archiveConfirmOpen}
        title={workspace.isArchived ? "Restore workspace" : "Archive workspace"}
        description={
          workspace.isArchived
            ? `Restore "${workspace.name}" so team members can access it again?`
            : `Archive "${workspace.name}"? It will be hidden from the active workspaces list.`
        }
        confirmLabel={workspace.isArchived ? "Restore" : "Archive"}
        destructive={!workspace.isArchived}
        loading={updateMutation.isPending}
        onConfirm={() => void handleToggleArchive()}
        onCancel={() => setArchiveConfirmOpen(false)}
      />

      <ConfirmModal
        open={Boolean(memberToRemove)}
        title="Remove member from workspace"
        description={
          memberToRemove
            ? `Remove ${memberToRemove.user.name} from "${workspace.name}"? They will also lose access to every project in it.`
            : undefined
        }
        confirmLabel="Remove"
        destructive
        loading={removeMemberMutation.isPending}
        onConfirm={() => void handleRemoveMember()}
        onCancel={() => setMemberToRemove(null)}
      />
    </Flex>
  );
}
