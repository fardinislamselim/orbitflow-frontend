"use client";

import { PlusOutlined, UploadOutlined } from "@ant-design/icons";
import { useForm } from "@tanstack/react-form";
import { Alert, App, Avatar, Flex, Input, Typography, Upload } from "antd";
import type { RcFile } from "antd/es/upload";
import { useEffect, useState } from "react";
import {
  AppButton,
  AppCard,
  EmptyState,
  LoadingSkeleton,
} from "@/components/ui";
import { useMe } from "@/features/auth/hooks/use-auth";
import { parseApiError } from "@/lib/api/client";
import { selectActiveOrgId, setActiveOrgId, useAppDispatch, useAppSelector } from "@/store";
import { orbitflowRadius, orbitflowSpacing } from "@/theme/tokens";
import {
  getStoredOrgId,
  persistActiveOrgId,
} from "../api/organizations.api";
import {
  useMyOrganizationsQuery,
  useOrganizationDetailQuery,
  useUpdateOrganizationMutation,
} from "../hooks/use-organizations";
import {
  type UpdateOrganizationFormValues,
  updateOrganizationSchema,
} from "../schemas/organizations.schema";
import { isOrgAdminRole } from "../utils/roles";
import { CreateOrganizationModal } from "./CreateOrganizationModal";

const { Text } = Typography;

export function OrganizationGeneralSettings() {
  const dispatch = useAppDispatch();
  const reduxOrgId = useAppSelector(selectActiveOrgId);
  const { message } = App.useApp();

  const [createOpen, setCreateOpen] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [removeLogo, setRemoveLogo] = useState(false);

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
  const isOrgAdmin = isOrgAdminRole(effectiveRole);

  useEffect(() => {
    if (resolvedOrgId && resolvedOrgId !== reduxOrgId) {
      persistActiveOrgId(resolvedOrgId);
      dispatch(setActiveOrgId(resolvedOrgId));
    }
  }, [resolvedOrgId, reduxOrgId, dispatch]);

  const orgDetailQuery = useOrganizationDetailQuery(resolvedOrgId);
  const org = orgDetailQuery.data;

  const updateMutation = useUpdateOrganizationMutation(resolvedOrgId ?? "");

  const defaultValues: UpdateOrganizationFormValues = {
    name: org?.name ?? "",
    slug: org?.slug ?? "",
    description: org?.description ?? "",
  };

  const form = useForm({
    defaultValues,
    validators: {
      onSubmit: updateOrganizationSchema,
    },
    onSubmit: async ({ value }) => {
      if (!resolvedOrgId) return;
      setServerError(null);

      try {
        if (logoFile) {
          const formData = new FormData();
          formData.append("name", value.name.trim());
          formData.append("slug", value.slug.trim().toLowerCase());
          formData.append("description", value.description.trim());
          formData.append("logo", logoFile);
          await updateMutation.mutateAsync(formData);
        } else {
          await updateMutation.mutateAsync({
            name: value.name.trim(),
            slug: value.slug.trim().toLowerCase(),
            description: value.description.trim() || null,
            ...(removeLogo ? { logo: null } : {}),
          });
        }
        setLogoFile(null);
        setRemoveLogo(false);
        message.success("Organization settings saved");
      } catch (error) {
        setServerError(parseApiError(error).message);
      }
    },
  });

  useEffect(() => {
    if (org) {
      form.setFieldValue("name", org.name);
      form.setFieldValue("slug", org.slug);
      form.setFieldValue("description", org.description ?? "");
      setLogoPreview(org.logo ?? null);
      setLogoFile(null);
      setRemoveLogo(false);
    }
  }, [org, form]);

  const handleBeforeUpload = (file: RcFile) => {
    if (file.size > 2 * 1024 * 1024) {
      message.error("Logo must be smaller than 2MB");
      return Upload.LIST_IGNORE;
    }
    setLogoFile(file);
    setRemoveLogo(false);
    const reader = new FileReader();
    reader.onload = () => {
      setLogoPreview(typeof reader.result === "string" ? reader.result : null);
    };
    reader.readAsDataURL(file);
    return false;
  };

  if (myOrgsQuery.isLoading || (resolvedOrgId && orgDetailQuery.isLoading)) {
    return <LoadingSkeleton variant="card" />;
  }

  if (!resolvedOrgId || !org) {
    return (
      <>
        <EmptyState
          title="No organization found"
          description="Create your first organization to manage workspaces, team members, and client portals."
          action={
            <AppButton
              variant="primary"
              icon={<PlusOutlined />}
              onClick={() => setCreateOpen(true)}
            >
              Create Organization
            </AppButton>
          }
        />
        <CreateOrganizationModal
          open={createOpen}
          onClose={() => setCreateOpen(false)}
        />
      </>
    );
  }

  return (
    <Flex vertical gap={orbitflowSpacing.gutterLg} style={{ maxWidth: 640 }}>
      <AppCard padding="xl">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            event.stopPropagation();
            void form.handleSubmit();
          }}
          noValidate
        >
          <Flex vertical gap={orbitflowSpacing.gutterLg}>
            {!isOrgAdmin && (
              <Alert
                type="info"
                showIcon
                title="Only organization admins can edit these settings."
              />
            )}

            {serverError && (
              <Alert
                type="error"
                showIcon
                title={serverError}
                closable
                onClose={() => setServerError(null)}
              />
            )}

            <Flex align="center" gap={orbitflowSpacing.gutterMd} wrap="wrap">
              {logoPreview ? (
                <Avatar
                  src={logoPreview}
                  shape="square"
                  size={64}
                  style={{
                    borderRadius: orbitflowRadius.md,
                    border: "1px solid var(--of-border)",
                  }}
                />
              ) : (
                <div
                  style={{
                    width: 64,
                    height: 64,
                    borderRadius: orbitflowRadius.md,
                    backgroundColor: "var(--of-primary)",
                    color: "var(--of-on-primary)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 22,
                    fontWeight: 600,
                    flexShrink: 0,
                  }}
                >
                  {org.name.slice(0, 2).toUpperCase()}
                </div>
              )}

              {isOrgAdmin && (
                <Flex vertical gap={orbitflowSpacing.gutterXs}>
                  <Flex align="center" gap={orbitflowSpacing.gutterSm}>
                    <Upload
                      accept="image/png,image/jpeg,image/webp"
                      showUploadList={false}
                      beforeUpload={handleBeforeUpload}
                    >
                      <AppButton variant="secondary" icon={<UploadOutlined />}>
                        Upload Logo
                      </AppButton>
                    </Upload>
                    {logoPreview && (
                      <AppButton
                        variant="ghost"
                        size="small"
                        onClick={() => {
                          setLogoFile(null);
                          setLogoPreview(null);
                          setRemoveLogo(true);
                        }}
                      >
                        Remove
                      </AppButton>
                    )}
                  </Flex>
                  <Text
                    style={{
                      fontSize: 12,
                      color: "var(--of-on-surface-muted)",
                    }}
                  >
                    PNG, JPG up to 2MB
                  </Text>
                </Flex>
              )}
            </Flex>

            <form.Field name="name">
              {(field) => (
                <Flex vertical gap={4}>
                  <label
                    htmlFor="org-name-input"
                    style={{
                      fontSize: 14,
                      fontWeight: 500,
                      color: "var(--of-on-surface)",
                    }}
                  >
                    Organization Name
                  </label>
                  <Input
                    id="org-name-input"
                    size="large"
                    disabled={!isOrgAdmin}
                    readOnly={!isOrgAdmin}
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
            </form.Field>

            <form.Field name="slug">
              {(field) => (
                <Flex vertical gap={4}>
                  <label
                    htmlFor="org-slug-input"
                    style={{
                      fontSize: 14,
                      fontWeight: 500,
                      color: "var(--of-on-surface)",
                    }}
                  >
                    Workspace URL
                  </label>
                  <Input
                    id="org-slug-input"
                    size="large"
                    disabled={!isOrgAdmin}
                    readOnly={!isOrgAdmin}
                    prefix={
                      <span style={{ color: "var(--of-on-surface-muted)" }}>
                        orbitflow.app/
                      </span>
                    }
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
            </form.Field>

            <form.Field name="description">
              {(field) => (
                <Flex vertical gap={4}>
                  <label
                    htmlFor="org-desc-input"
                    style={{
                      fontSize: 14,
                      fontWeight: 500,
                      color: "var(--of-on-surface)",
                    }}
                  >
                    Short Description
                  </label>
                  <Input.TextArea
                    id="org-desc-input"
                    rows={3}
                    disabled={!isOrgAdmin}
                    readOnly={!isOrgAdmin}
                    value={field.state.value}
                    onChange={(e) => field.handleChange(e.target.value)}
                    onBlur={field.handleBlur}
                  />
                </Flex>
              )}
            </form.Field>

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
              <AppButton
                variant="secondary"
                icon={<PlusOutlined />}
                onClick={() => setCreateOpen(true)}
              >
                New Organization
              </AppButton>

              {isOrgAdmin && (
                <form.Subscribe selector={(s) => [s.isSubmitting] as const}>
                  {([isSubmitting]) => (
                    <AppButton
                      variant="primary"
                      htmlType="submit"
                      loading={isSubmitting || updateMutation.isPending}
                    >
                      Save Changes
                    </AppButton>
                  )}
                </form.Subscribe>
              )}
            </Flex>
          </Flex>
        </form>
      </AppCard>

      <CreateOrganizationModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
      />
    </Flex>
  );
}
