"use client";

import { PlusOutlined } from "@ant-design/icons";
import { Alert, App, Flex, Modal, Select, Table, Typography } from "antd";
import type { ColumnsType } from "antd/es/table";
import { useEffect, useMemo, useState } from "react";
import {
  AppButton,
  AppCard,
  ConfirmModal,
  EmptyState,
  LoadingSkeleton,
  StatusBadge,
  UserAvatar,
} from "@/components/ui";
import { isClientRole } from "@/constants/routes";
import { useMe } from "@/features/auth/hooks/use-auth";
import {
  getStoredOrgId,
  persistActiveOrgId,
} from "@/features/organizations/api/organizations.api";
import {
  useMyOrganizationsQuery,
  useOrganizationDetailQuery,
} from "@/features/organizations/hooks/use-organizations";
import { isOrgAdminRole } from "@/features/organizations/utils/roles";
import { parseApiError } from "@/lib/api/client";
import {
  selectActiveOrgId,
  setActiveOrgId,
  useAppDispatch,
  useAppSelector,
} from "@/store";
import { orbitflowSpacing } from "@/theme/tokens";
import {
  useAddProjectMemberMutation,
  useProjectDetailQuery,
  useProjectMembersQuery,
  useRemoveProjectMemberMutation,
  useUpdateProjectMemberMutation,
} from "../hooks/use-projects";
import type { ProjectMemberItem, ProjectRole } from "../types/projects.types";

const { Text, Title } = Typography;

const INTERNAL_PROJECT_ROLES: ProjectRole[] = ["PROJECT_MANAGER", "MEMBER"];
const CLIENT_PROJECT_ROLES: ProjectRole[] = ["CLIENT_APPROVER", "CLIENT_VIEWER"];

interface ProjectMembersViewProps {
  projectId: string;
}

export function ProjectMembersView({ projectId }: ProjectMembersViewProps) {
  const dispatch = useAppDispatch();
  const reduxOrgId = useAppSelector(selectActiveOrgId);
  const { message } = App.useApp();

  const [addOpen, setAddOpen] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState<string | undefined>(
    undefined,
  );
  const [selectedRole, setSelectedRole] = useState<ProjectRole>("MEMBER");
  const [addError, setAddError] = useState<string | null>(null);
  const [memberToRemove, setMemberToRemove] =
    useState<ProjectMemberItem | null>(null);

  const meQuery = useMe();
  const myOrgsQuery = useMyOrganizationsQuery();
  const orgs = myOrgsQuery.data ?? [];
  const storedOrReduxOrgId = reduxOrgId ?? getStoredOrgId();
  const resolvedOrgId = myOrgsQuery.isSuccess
    ? (orgs.find((o) => o.id === storedOrReduxOrgId)?.id ??
      orgs[0]?.id ??
      null)
    : (storedOrReduxOrgId ?? null);

  useEffect(() => {
    if (resolvedOrgId && resolvedOrgId !== reduxOrgId) {
      persistActiveOrgId(resolvedOrgId);
      dispatch(setActiveOrgId(resolvedOrgId));
    }
  }, [resolvedOrgId, reduxOrgId, dispatch]);

  const activeOrgSummary =
    orgs.find((o) => o.id === resolvedOrgId) ?? orgs[0] ?? null;
  const effectiveRole =
    meQuery.data?.role === "SUPER_ADMIN"
      ? "SUPER_ADMIN"
      : (activeOrgSummary?.role ?? meQuery.data?.role);
  const isManager =
    isOrgAdminRole(effectiveRole) || effectiveRole === "PROJECT_MANAGER";

  const projectQuery = useProjectDetailQuery(resolvedOrgId, projectId);
  const membersQuery = useProjectMembersQuery(resolvedOrgId, projectId);
  const orgDetailQuery = useOrganizationDetailQuery(
    isManager ? resolvedOrgId : null,
  );

  const addMutation = useAddProjectMemberMutation(projectId);
  const updateMutation = useUpdateProjectMemberMutation(projectId);
  const removeMutation = useRemoveProjectMemberMutation(projectId);

  const members = membersQuery.data ?? [];
  const orgMembers = orgDetailQuery.data?.members ?? [];

  const eligibleOrgMembers = useMemo(() => {
    const existingIds = new Set(members.map((m) => m.user.id));
    return orgMembers.filter(
      (m) => m.status === "ACTIVE" && !existingIds.has(m.userId),
    );
  }, [members, orgMembers]);

  const selectedOrgMember = useMemo(
    () => eligibleOrgMembers.find((m) => m.userId === selectedUserId) ?? null,
    [eligibleOrgMembers, selectedUserId],
  );

  const availableRolesForSelected = useMemo(() => {
    if (!selectedOrgMember) return INTERNAL_PROJECT_ROLES;
    return isClientRole(selectedOrgMember.role)
      ? CLIENT_PROJECT_ROLES
      : INTERNAL_PROJECT_ROLES;
  }, [selectedOrgMember]);

  useEffect(() => {
    if (!availableRolesForSelected.includes(selectedRole)) {
      setSelectedRole(availableRolesForSelected[0] ?? "MEMBER");
    }
  }, [availableRolesForSelected, selectedRole]);

  const handleOpenAddModal = () => {
    setSelectedUserId(undefined);
    setSelectedRole("MEMBER");
    setAddError(null);
    setAddOpen(true);
  };

  const handleAddMember = async () => {
    if (!selectedUserId) {
      setAddError("Please select an organization member.");
      return;
    }
    setAddError(null);
    try {
      await addMutation.mutateAsync({
        userId: selectedUserId,
        role: selectedRole,
      });
      message.success("Member added to project");
      setAddOpen(false);
    } catch (error) {
      setAddError(parseApiError(error).message);
    }
  };

  const handleRoleChange = async (memberId: string, role: ProjectRole) => {
    try {
      await updateMutation.mutateAsync({ memberId, payload: { role } });
      message.success("Project role updated");
    } catch (error) {
      message.error(parseApiError(error).message);
    }
  };

  const handleConfirmRemove = async () => {
    if (!memberToRemove) return;
    try {
      await removeMutation.mutateAsync(memberToRemove.id);
      message.success(`${memberToRemove.user.name} removed from project`);
      setMemberToRemove(null);
    } catch (error) {
      message.error(parseApiError(error).message);
    }
  };

  const columns: ColumnsType<ProjectMemberItem> = [
    {
      title: "Member",
      key: "member",
      render: (_, record) => (
        <Flex align="center" gap={orbitflowSpacing.gutterSm}>
          <UserAvatar
            src={record.user.avatar}
            name={record.user.name}
            size={32}
          />
          <Flex vertical>
            <Text strong style={{ fontSize: 13 }}>
              {record.user.name}
            </Text>
            <Text type="secondary" style={{ fontSize: 12 }}>
              {record.user.email}
            </Text>
          </Flex>
        </Flex>
      ),
    },
    {
      title: "Project Role",
      key: "role",
      width: 210,
      render: (_, record) => {
        if (!isManager) {
          return <StatusBadge status="INTERNAL" label={record.role} />;
        }
        const roleChoices = isClientRole(record.role)
          ? CLIENT_PROJECT_ROLES
          : INTERNAL_PROJECT_ROLES;
        return (
          <Select
            size="small"
            value={record.role}
            disabled={updateMutation.isPending}
            options={roleChoices.map((r) => ({ label: r, value: r }))}
            style={{ width: 175 }}
            onChange={(val) =>
              void handleRoleChange(record.id, val as ProjectRole)
            }
          />
        );
      },
    },
    {
      title: "Joined",
      dataIndex: "joinedAt",
      key: "joinedAt",
      width: 140,
      render: (joinedAt: string) => (
        <Text type="secondary" style={{ fontSize: 12 }}>
          {new Date(joinedAt).toLocaleDateString()}
        </Text>
      ),
    },
    ...(isManager
      ? [
          {
            title: "Actions",
            key: "actions",
            align: "right" as const,
            width: 100,
            render: (_: unknown, record: ProjectMemberItem) => (
              <AppButton
                variant="ghost"
                size="small"
                onClick={() => setMemberToRemove(record)}
                style={{ color: "var(--of-error-fg)" }}
              >
                Remove
              </AppButton>
            ),
          },
        ]
      : []),
  ];

  if (
    myOrgsQuery.isLoading ||
    membersQuery.isLoading ||
    projectQuery.isLoading
  ) {
    return <LoadingSkeleton variant="table" rows={5} />;
  }

  if (membersQuery.isError) {
    return (
      <Alert
        type="error"
        showIcon
        title="Failed to load project members"
        description={parseApiError(membersQuery.error).message}
        action={
          <AppButton size="small" onClick={() => void membersQuery.refetch()}>
            Retry
          </AppButton>
        }
      />
    );
  }

  return (
    <Flex vertical gap={orbitflowSpacing.gutterMd}>
      <Flex
        justify="space-between"
        align="center"
        wrap="wrap"
        gap={orbitflowSpacing.gutterSm}
      >
        <div>
          <Title level={5} style={{ margin: 0 }}>
            Project Members
          </Title>
          <Text type="secondary" style={{ fontSize: 13 }}>
            {members.length}{" "}
            {members.length === 1 ? "member assigned" : "members assigned"} to{" "}
            {projectQuery.data?.name ?? "this project"}.
          </Text>
        </div>

        {isManager && (
          <AppButton
            variant="primary"
            icon={<PlusOutlined />}
            onClick={handleOpenAddModal}
          >
            Add Member
          </AppButton>
        )}
      </Flex>

      <AppCard padding="md" style={{ padding: 0, overflow: "hidden" }}>
        {members.length === 0 ? (
          <EmptyState
            title="No members assigned yet"
            description="Add organization members to collaborate on tasks and deliverables."
          />
        ) : (
          <Table<ProjectMemberItem>
            rowKey="id"
            columns={columns}
            dataSource={members}
            pagination={false}
          />
        )}
      </AppCard>

      <Modal
        open={addOpen}
        onCancel={() => setAddOpen(false)}
        title="Add Member to Project"
        footer={null}
        centered
        destroyOnHidden
      >
        <Flex
          vertical
          gap={orbitflowSpacing.gutterMd}
          style={{ marginTop: orbitflowSpacing.gutterSm }}
        >
          {addError && (
            <Alert
              type="error"
              showIcon
              title={addError}
              closable
              onClose={() => setAddError(null)}
            />
          )}

          <Flex vertical gap={4}>
            <Text strong style={{ fontSize: 13 }}>
              Organization Member
            </Text>
            <Select
              showSearch
              placeholder="Search and select a member..."
              value={selectedUserId}
              loading={orgDetailQuery.isLoading}
              optionFilterProp="label"
              onChange={(val) => setSelectedUserId(val)}
              options={eligibleOrgMembers.map((m) => ({
                value: m.userId,
                label: `${m.user.name} (${m.user.email}) — ${m.role}`,
              }))}
              notFoundContent="All active organization members are already in this project."
              style={{ width: "100%" }}
            />
          </Flex>

          <Flex vertical gap={4}>
            <Text strong style={{ fontSize: 13 }}>
              Project Role
            </Text>
            <Select
              value={selectedRole}
              onChange={(val) => setSelectedRole(val as ProjectRole)}
              options={availableRolesForSelected.map((r) => ({
                label: r,
                value: r,
              }))}
              style={{ width: "100%" }}
            />
          </Flex>

          <Flex
            justify="flex-end"
            gap={orbitflowSpacing.gutterSm}
            style={{ marginTop: orbitflowSpacing.gutterXs }}
          >
            <AppButton variant="secondary" onClick={() => setAddOpen(false)}>
              Cancel
            </AppButton>
            <AppButton
              variant="primary"
              loading={addMutation.isPending}
              disabled={!selectedUserId}
              onClick={() => void handleAddMember()}
            >
              Add Member
            </AppButton>
          </Flex>
        </Flex>
      </Modal>

      <ConfirmModal
        open={Boolean(memberToRemove)}
        title="Remove project member?"
        description={
          memberToRemove
            ? `Remove ${memberToRemove.user.name} from this project?`
            : ""
        }
        confirmLabel="Remove"
        destructive
        loading={removeMutation.isPending}
        onCancel={() => setMemberToRemove(null)}
        onConfirm={() => void handleConfirmRemove()}
      />
    </Flex>
  );
}
