"use client";

import {
  LockOutlined,
  PlusOutlined,
  ReloadOutlined,
  SearchOutlined,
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
  Table,
  Tooltip,
  Typography,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import { useEffect, useMemo, useState } from "react";
import {
  AppButton,
  AppCard,
  ConfirmModal,
  EmptyState,
  LoadingSkeleton,
  StatusBadge,
} from "@/components/ui";
import { useMe } from "@/features/auth/hooks/use-auth";
import { parseApiError } from "@/lib/api/client";
import {
  selectActiveOrgId,
  setActiveOrgId,
  useAppDispatch,
  useAppSelector,
} from "@/store";
import { orbitflowSpacing } from "@/theme/tokens";
import {
  getStoredOrgId,
  persistActiveOrgId,
} from "../api/organizations.api";
import {
  useInvitationsQuery,
  useMyOrganizationsQuery,
  useOrganizationDetailQuery,
  useRemoveMemberMutation,
  useResendInvitationMutation,
  useRevokeInvitationMutation,
  useSendInvitationMutation,
  useUpdateMemberRoleMutation,
} from "../hooks/use-organizations";
import {
  ORGANIZATION_ROLES,
  type SendInvitationFormValues,
  sendInvitationSchema,
} from "../schemas/organizations.schema";
import type {
  OrganizationInvitation,
  OrganizationMember,
  OrganizationRole,
} from "../types/organizations.types";
import {
  canManageMemberRole,
  getAssignableRoles,
  isOrgAdminRole,
} from "../utils/roles";

const { Text, Title } = Typography;

const ROLE_OPTIONS = ORGANIZATION_ROLES.map((role) => ({
  label: role,
  value: role,
}));

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0]?.[0] ?? ""}${parts[1]?.[0] ?? ""}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

export function OrganizationMembersPanel() {
  const dispatch = useAppDispatch();
  const reduxOrgId = useAppSelector(selectActiveOrgId);
  const { message } = App.useApp();

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteError, setInviteError] = useState<string | null>(null);
  const [memberToRemove, setMemberToRemove] =
    useState<OrganizationMember | null>(null);
  const [inviteToRevoke, setInviteToRevoke] =
    useState<OrganizationInvitation | null>(null);

  const meQuery = useMe();
  const myOrgsQuery = useMyOrganizationsQuery();
  const orgs = myOrgsQuery.data ?? [];
  const storedOrReduxOrgId = reduxOrgId ?? getStoredOrgId();
  const resolvedOrgId = myOrgsQuery.isSuccess
    ? (orgs.find((o) => o.id === storedOrReduxOrgId)?.id ??
      orgs[0]?.id ??
      null)
    : (storedOrReduxOrgId ?? null);

  const activeOrgSummary =
    orgs.find((o) => o.id === resolvedOrgId) ?? orgs[0] ?? null;
  const effectiveRole =
    meQuery.data?.role === "SUPER_ADMIN"
      ? "SUPER_ADMIN"
      : (activeOrgSummary?.role ?? meQuery.data?.role);
  const currentUserId = meQuery.data?.id;
  const isOrgAdmin = isOrgAdminRole(effectiveRole);
  const assignableRoleOptions = useMemo(
    () =>
      getAssignableRoles(effectiveRole, ORGANIZATION_ROLES).map((role) => ({
        label: role,
        value: role,
      })),
    [effectiveRole],
  );

  useEffect(() => {
    if (resolvedOrgId && resolvedOrgId !== reduxOrgId) {
      persistActiveOrgId(resolvedOrgId);
      dispatch(setActiveOrgId(resolvedOrgId));
    }
  }, [resolvedOrgId, reduxOrgId, dispatch]);

  const orgDetailQuery = useOrganizationDetailQuery(resolvedOrgId);
  const invitationsQuery = useInvitationsQuery(
    isOrgAdmin ? resolvedOrgId : null,
    {
      limit: 50,
    },
  );

  const updateRoleMutation = useUpdateMemberRoleMutation(resolvedOrgId ?? "");
  const removeMemberMutation = useRemoveMemberMutation(resolvedOrgId ?? "");
  const sendInviteMutation = useSendInvitationMutation(resolvedOrgId ?? "");
  const resendInviteMutation = useResendInvitationMutation(resolvedOrgId ?? "");
  const revokeInviteMutation = useRevokeInvitationMutation(resolvedOrgId ?? "");

  const members = orgDetailQuery.data?.members ?? [];
  const invitations = invitationsQuery.data?.data ?? [];

  const adminCount = useMemo(
    () => members.filter((m) => m.role === "ORG_ADMIN").length,
    [members],
  );

  const filteredMembers = useMemo(() => {
    const query = search.trim().toLowerCase();
    return members.filter((member) => {
      const matchesRole = roleFilter === "all" || member.role === roleFilter;
      const matchesSearch =
        !query ||
        member.user.name.toLowerCase().includes(query) ||
        member.user.email.toLowerCase().includes(query);
      return matchesRole && matchesSearch;
    });
  }, [members, search, roleFilter]);

  const inviteDefaults: SendInvitationFormValues = {
    email: "",
    role: "TEAM_MEMBER",
  };

  const inviteForm = useForm({
    defaultValues: inviteDefaults,
    validators: {
      onSubmit: sendInvitationSchema,
    },
    onSubmit: async ({ value }) => {
      setInviteError(null);
      try {
        await sendInviteMutation.mutateAsync({
          email: value.email.trim(),
          role: value.role,
        });
        message.success("Invitation sent successfully");
        inviteForm.reset();
        setInviteOpen(false);
        void invitationsQuery.refetch();
      } catch (error) {
        setInviteError(parseApiError(error).message);
      }
    },
  });

  const handleRoleChange = async (
    userId: string,
    nextRole: OrganizationRole,
  ) => {
    try {
      await updateRoleMutation.mutateAsync({ userId, role: nextRole });
      message.success("Member role updated");
    } catch (error) {
      message.error(parseApiError(error).message);
    }
  };

  const handleConfirmRemoveMember = async () => {
    if (!memberToRemove) return;
    try {
      await removeMemberMutation.mutateAsync(memberToRemove.userId);
      message.success(`${memberToRemove.user.name} removed from organization`);
      setMemberToRemove(null);
    } catch (error) {
      message.error(parseApiError(error).message);
    }
  };

  const handleResendInvite = async (invitationId: string) => {
    try {
      await resendInviteMutation.mutateAsync(invitationId);
      message.success("Invitation resent");
      void invitationsQuery.refetch();
    } catch (error) {
      message.error(parseApiError(error).message);
    }
  };

  const handleConfirmRevokeInvite = async () => {
    if (!inviteToRevoke) return;
    try {
      await revokeInviteMutation.mutateAsync(inviteToRevoke.id);
      message.success("Invitation revoked");
      setInviteToRevoke(null);
      void invitationsQuery.refetch();
    } catch (error) {
      message.error(parseApiError(error).message);
    }
  };

  const memberColumns: ColumnsType<OrganizationMember> = [
    {
      title: "Member",
      key: "member",
      render: (_, record) => (
        <Flex align="center" gap={orbitflowSpacing.gutterSm}>
          <Avatar
            src={record.user.avatar ?? undefined}
            size={32}
            style={{
              backgroundColor: "var(--of-internal-bg)",
              color: "var(--of-internal-fg)",
              fontSize: 12,
              fontWeight: 600,
              flexShrink: 0,
            }}
          >
            {getInitials(record.user.name)}
          </Avatar>
          <Flex vertical>
            <Text
              style={{
                fontWeight: 500,
                color: "var(--of-on-surface)",
              }}
            >
              {record.user.name}
            </Text>
            <Text
              style={{
                fontSize: 12,
                color: "var(--of-on-surface-muted)",
              }}
            >
              {record.user.email}
            </Text>
          </Flex>
        </Flex>
      ),
    },
    {
      title: "Role",
      key: "role",
      width: 220,
      render: (_, record) => {
        const isSelf = Boolean(currentUserId && record.userId === currentUserId);
        const canEditThisRole =
          isOrgAdmin && !isSelf && canManageMemberRole(effectiveRole, record.role);

        if (!canEditThisRole) {
          return <StatusBadge status="INTERNAL" label={record.role} />;
        }
        const isSoleAdmin =
          record.role === "ORG_ADMIN" && adminCount <= 1;
        return (
          <Flex align="center" gap={orbitflowSpacing.gutterXs}>
            <Select
              size="small"
              value={record.role}
              disabled={isSoleAdmin || updateRoleMutation.isPending}
              options={assignableRoleOptions}
              style={{ width: 175 }}
              onChange={(val) =>
                void handleRoleChange(record.userId, val as OrganizationRole)
              }
            />
            {isSoleAdmin && (
              <Tooltip title="Cannot change role of the sole remaining ORG_ADMIN">
                <LockOutlined
                  style={{ color: "var(--of-on-surface-muted)" }}
                />
              </Tooltip>
            )}
          </Flex>
        );
      },
    },
    {
      title: "Status",
      key: "status",
      width: 120,
      render: (_, record) => (
        <StatusBadge
          status={record.status === "ACTIVE" ? "ACTIVE" : "CHANGES_REQUESTED"}
          label={record.status}
        />
      ),
    },
    ...(isOrgAdmin
      ? [
          {
            title: "Actions",
            key: "actions",
            align: "right" as const,
            width: 110,
            render: (_: unknown, record: OrganizationMember) => {
              const isSelf = Boolean(
                currentUserId && record.userId === currentUserId,
              );
              const canRemoveThisMember =
                !isSelf && canManageMemberRole(effectiveRole, record.role);

              if (!canRemoveThisMember) {
                return null;
              }

              const isSoleAdmin =
                record.role === "ORG_ADMIN" && adminCount <= 1;
              return (
                <Tooltip
                  title={
                    isSoleAdmin
                      ? "Cannot remove the sole remaining ORG_ADMIN"
                      : undefined
                  }
                >
                  <AppButton
                    variant="ghost"
                    size="small"
                    disabled={isSoleAdmin}
                    onClick={() => setMemberToRemove(record)}
                    style={{
                      color: isSoleAdmin
                        ? "var(--of-on-surface-muted)"
                        : "var(--of-error-fg)",
                    }}
                  >
                    Remove
                  </AppButton>
                </Tooltip>
              );
            },
          },
        ]
      : []),
  ];

  const invitationColumns: ColumnsType<OrganizationInvitation> = [
    {
      title: "Email",
      dataIndex: "email",
      key: "email",
      render: (email: string) => (
        <Text style={{ fontWeight: 500, color: "var(--of-on-surface)" }}>
          {email}
        </Text>
      ),
    },
    {
      title: "Role",
      dataIndex: "role",
      key: "role",
      render: (role: string) => <StatusBadge status="INTERNAL" label={role} />,
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (status: string) => (
        <StatusBadge
          status={
            status === "ACCEPTED"
              ? "APPROVED"
              : status === "REVOKED" || status === "EXPIRED"
                ? "OVERDUE"
                : "CHANGES_REQUESTED"
          }
          label={status}
        />
      ),
    },
    {
      title: "Expires",
      dataIndex: "expiresAt",
      key: "expiresAt",
      render: (expiresAt: string) => (
        <Text style={{ fontSize: 12, color: "var(--of-on-surface-muted)" }}>
          {new Date(expiresAt).toLocaleDateString()}
        </Text>
      ),
    },
    {
      title: "Actions",
      key: "actions",
      align: "right",
      render: (_, record) =>
        record.status === "PENDING" ? (
          <Space size="small">
            <AppButton
              variant="ghost"
              size="small"
              icon={<ReloadOutlined />}
              loading={resendInviteMutation.isPending}
              onClick={() => void handleResendInvite(record.id)}
            >
              Resend
            </AppButton>
            <AppButton
              variant="ghost"
              size="small"
              onClick={() => setInviteToRevoke(record)}
              style={{ color: "var(--of-error-fg)" }}
            >
              Revoke
            </AppButton>
          </Space>
        ) : (
          <Text style={{ fontSize: 12, color: "var(--of-on-surface-muted)" }}>
            —
          </Text>
        ),
    },
  ];

  if (myOrgsQuery.isLoading || (resolvedOrgId && orgDetailQuery.isLoading)) {
    return <LoadingSkeleton variant="table" rows={5} />;
  }

  if (!resolvedOrgId) {
    return (
      <EmptyState
        title="No organization selected"
        description="Select or create an organization in General settings to manage team members."
      />
    );
  }

  return (
    <Flex vertical gap={orbitflowSpacing.gutterLg}>
      <Flex
        justify="space-between"
        align="center"
        wrap="wrap"
        gap={orbitflowSpacing.gutterMd}
      >
        <Flex align="center" gap={orbitflowSpacing.gutterSm} wrap="wrap">
          <Input
            allowClear
            prefix={
              <SearchOutlined style={{ color: "var(--of-on-surface-muted)" }} />
            }
            placeholder="Search members by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ width: 280 }}
          />
          <Select
            value={roleFilter}
            onChange={setRoleFilter}
            style={{ width: 190 }}
            options={[
              { label: "All Roles", value: "all" },
              ...ROLE_OPTIONS,
            ]}
          />
        </Flex>

        {isOrgAdmin && (
          <AppButton
            variant="primary"
            icon={<PlusOutlined />}
            onClick={() => setInviteOpen(true)}
          >
            Invite Member
          </AppButton>
        )}
      </Flex>

      <AppCard padding="md" style={{ padding: 0, overflow: "hidden" }}>
        <Table<OrganizationMember>
          rowKey="id"
          columns={memberColumns}
          dataSource={filteredMembers}
          pagination={false}
          locale={{ emptyText: "No matching members found." }}
        />
      </AppCard>

      {isOrgAdmin && (
        <Flex vertical gap={orbitflowSpacing.gutterSm}>
          <Title
            level={5}
            style={{ margin: 0, color: "var(--of-on-surface)" }}
          >
            Invitations
          </Title>
          <AppCard padding="md" style={{ padding: 0, overflow: "hidden" }}>
            <Table<OrganizationInvitation>
              rowKey="id"
              columns={invitationColumns}
              dataSource={invitations}
              loading={invitationsQuery.isLoading}
              pagination={false}
              locale={{ emptyText: "No invitations sent yet." }}
            />
          </AppCard>
        </Flex>
      )}

      <Modal
        open={inviteOpen}
        onCancel={() => setInviteOpen(false)}
        title="Invite a team member or client"
        footer={null}
        centered
        destroyOnHidden
      >
        <Text
          style={{
            display: "block",
            marginBottom: orbitflowSpacing.gutterMd,
            color: "var(--of-on-surface-muted)",
          }}
        >
          Send an email invitation with role-scoped organization access.
        </Text>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            event.stopPropagation();
            void inviteForm.handleSubmit();
          }}
          noValidate
        >
          <Flex vertical gap={orbitflowSpacing.gutterMd}>
            {inviteError && (
              <Alert
                type="error"
                showIcon
                title={inviteError}
                closable
                onClose={() => setInviteError(null)}
              />
            )}

            <inviteForm.Field name="email">
              {(field) => (
                <Flex vertical gap={4}>
                  <label
                    htmlFor="invite-email-input"
                    style={{
                      fontSize: 14,
                      fontWeight: 500,
                      color: "var(--of-on-surface)",
                    }}
                  >
                    Work Email
                  </label>
                  <Input
                    id="invite-email-input"
                    type="email"
                    size="large"
                    placeholder="colleague@company.com"
                    value={field.state.value}
                    onChange={(e) => field.handleChange(e.target.value)}
                    onBlur={field.handleBlur}
                    status={
                      field.state.meta.errors.length > 0 ? "error" : undefined
                    }
                  />
                  {field.state.meta.errors[0] && (
                    <Text type="danger" style={{ fontSize: 12 }}>
                      {String(field.state.meta.errors[0]?.message ?? field.state.meta.errors[0])}
                    </Text>
                  )}
                </Flex>
              )}
            </inviteForm.Field>

            <inviteForm.Field name="role">
              {(field) => (
                <Flex vertical gap={4}>
                  <label
                    htmlFor="invite-role-select"
                    style={{
                      fontSize: 14,
                      fontWeight: 500,
                      color: "var(--of-on-surface)",
                    }}
                  >
                    Role
                  </label>
                  <Select
                    id="invite-role-select"
                    size="large"
                    value={field.state.value}
                    options={ROLE_OPTIONS}
                    onChange={(val) =>
                      field.handleChange(val as OrganizationRole)
                    }
                  />
                </Flex>
              )}
            </inviteForm.Field>

            <Flex
              justify="end"
              gap={orbitflowSpacing.gutterSm}
              style={{
                paddingTop: orbitflowSpacing.gutterSm,
                borderTop: "1px solid var(--of-border-subtle)",
              }}
            >
              <AppButton
                variant="secondary"
                onClick={() => setInviteOpen(false)}
              >
                Cancel
              </AppButton>
              <inviteForm.Subscribe selector={(s) => [s.isSubmitting] as const}>
                {([isSubmitting]) => (
                  <AppButton
                    variant="primary"
                    htmlType="submit"
                    loading={isSubmitting || sendInviteMutation.isPending}
                  >
                    Send Invitation
                  </AppButton>
                )}
              </inviteForm.Subscribe>
            </Flex>
          </Flex>
        </form>
      </Modal>

      <ConfirmModal
        open={Boolean(memberToRemove)}
        title="Remove organization member"
        description={
          memberToRemove
            ? `Are you sure you want to remove ${memberToRemove.user.name} (${memberToRemove.user.email}) from this organization?`
            : undefined
        }
        confirmLabel="Remove Member"
        destructive
        loading={removeMemberMutation.isPending}
        onConfirm={() => void handleConfirmRemoveMember()}
        onCancel={() => setMemberToRemove(null)}
      />

      <ConfirmModal
        open={Boolean(inviteToRevoke)}
        title="Revoke invitation"
        description={
          inviteToRevoke
            ? `Are you sure you want to revoke the pending invitation for ${inviteToRevoke.email}?`
            : undefined
        }
        confirmLabel="Revoke Invitation"
        destructive
        loading={revokeInviteMutation.isPending}
        onConfirm={() => void handleConfirmRevokeInvite()}
        onCancel={() => setInviteToRevoke(null)}
      />
    </Flex>
  );
}
