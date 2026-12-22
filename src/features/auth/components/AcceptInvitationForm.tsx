"use client";

import { ExclamationCircleOutlined, TeamOutlined } from "@ant-design/icons";
import { useForm } from "@tanstack/react-form";
import { Alert, App, Flex, Input, Typography } from "antd";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AppButton, LoadingSkeleton, StatusBadge } from "@/components/ui";
import { getDefaultHomeForRole } from "@/constants/routes";
import { parseApiError } from "@/lib/api/client";
import { setActiveOrgId, useAppDispatch } from "@/store";
import { orbitflowRadius, orbitflowSpacing } from "@/theme/tokens";
import {
  useAcceptInvitationMutation,
  useVerifyInvitationQuery,
} from "../hooks/use-auth";
import {
  type AcceptInvitationFormValues,
  acceptInvitationSchema,
} from "../schemas/auth.schema";
import { AuthCardLayout } from "./AuthCardLayout";
import { AuthFormField } from "./AuthFormField";
import { PasswordStrengthMeter } from "./PasswordStrengthMeter";

const { Text } = Typography;

interface AcceptInvitationFormProps {
  token?: string;
  email?: string;
  organizationName?: string;
}

interface OfetchLikeError {
  data?: {
    message?: string;
    error?: { message?: string };
  };
  response?: {
    _data?: {
      message?: string;
      error?: { message?: string };
    };
  };
  message?: string;
}

function extractInvitationErrorMessage(error: unknown): string {
  if (error && typeof error === "object") {
    const err = error as OfetchLikeError;
    const nested =
      err?.data?.error?.message ??
      err?.response?._data?.error?.message ??
      err?.data?.message ??
      err?.response?._data?.message;
    if (typeof nested === "string" && nested.trim().length > 0) {
      return nested.trim();
    }
  }
  const parsed = parseApiError(error);
  if (
    parsed.message &&
    !parsed.message.startsWith("[GET]") &&
    !parsed.message.startsWith("[POST]")
  ) {
    return parsed.message;
  }
  return "This invitation link is invalid or has been revoked.";
}

export function AcceptInvitationForm({
  token,
  email: initialEmail,
  organizationName: initialOrgName,
}: AcceptInvitationFormProps) {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { message } = App.useApp();
  const [serverError, setServerError] = useState<string | null>(null);

  const verifyQuery = useVerifyInvitationQuery(token);
  const acceptMutation = useAcceptInvitationMutation();

  const invitation = verifyQuery.data;
  const resolvedEmail = invitation?.email ?? initialEmail;
  const resolvedOrgName =
    invitation?.organizationName ??
    invitation?.organization?.name ??
    initialOrgName;
  const userExists = Boolean(
    invitation?.userExists ?? invitation?.accountExists,
  );

  const defaultValues: AcceptInvitationFormValues = {
    fullName: "",
    password: "",
    confirmPassword: "",
  };

  const form = useForm({
    defaultValues,
    validators: {
      onSubmit: acceptInvitationSchema,
    },
    onSubmit: async ({ value }) => {
      if (!token) {
        setServerError(
          "Invitation token is missing or invalid. Please use the link from your invitation email.",
        );
        return;
      }

      setServerError(null);
      try {
        const res = await acceptMutation.mutateAsync({
          token,
          name: value.fullName.trim(),
          password: value.password,
        });
        const orgId = res?.data?.organization?.id ?? invitation?.organizationId;
        if (orgId) {
          dispatch(setActiveOrgId(orgId));
        }
        message.success("Invitation accepted! Welcome to OrbitFlow.");
        router.push(getDefaultHomeForRole(invitation?.role));
      } catch (error) {
        setServerError(parseApiError(error).message);
      }
    },
  });

  const handleExistingAccountAccept = async () => {
    if (!token) {
      setServerError("Invitation token is missing or invalid.");
      return;
    }

    setServerError(null);
    try {
      const res = await acceptMutation.mutateAsync({ token });
      const data = res?.data as
        | (typeof res.data & { requiresLogin?: boolean })
        | undefined;
      const orgId = data?.organization?.id ?? invitation?.organizationId;
      if (orgId) {
        dispatch(setActiveOrgId(orgId));
      }
      if (data?.requiresLogin) {
        message.success("Invitation accepted! Please sign in to continue.");
        const target = getDefaultHomeForRole(invitation?.role);
        router.push(`/login?redirect=${encodeURIComponent(target)}`);
        return;
      }
      message.success("Invitation accepted! Welcome to OrbitFlow.");
      router.push(getDefaultHomeForRole(invitation?.role));
    } catch (error) {
      setServerError(parseApiError(error).message);
    }
  };

  const verifyErrorMessage = verifyQuery.error
    ? extractInvitationErrorMessage(verifyQuery.error)
    : null;
  const isInvalidOrMissing =
    !token ||
    verifyQuery.isError ||
    (!verifyQuery.isLoading && !verifyQuery.isPending && !invitation);

  if (verifyQuery.isLoading || (Boolean(token) && verifyQuery.isPending)) {
    return (
      <AuthCardLayout
        title="Accept workspace invitation"
        subtitle="Verifying your invitation link..."
        icon={<TeamOutlined />}
        iconVariant="tinted"
      >
        <LoadingSkeleton variant="card" rows={4} />
      </AuthCardLayout>
    );
  }

  if (isInvalidOrMissing) {
    return (
      <AuthCardLayout
        title="Invitation unavailable"
        subtitle="We could not validate this invitation link."
        icon={<ExclamationCircleOutlined />}
        iconVariant="tinted"
      >
        <Flex vertical gap={orbitflowSpacing.gutterMd}>
          <Alert
            type="error"
            showIcon
            title={
              !token
                ? "Invitation token was not found in the URL. Please check the link from your email."
                : (verifyErrorMessage ??
                  "This invitation link is invalid or has been revoked.")
            }
          />
          <Link href="/login" style={{ width: "100%" }}>
            <AppButton variant="primary" size="large" block>
              Back to Login
            </AppButton>
          </Link>
        </Flex>
      </AuthCardLayout>
    );
  }

  const subtitle = resolvedOrgName
    ? userExists
      ? `You've been invited to join ${resolvedOrgName}.`
      : `Complete your profile to join ${resolvedOrgName}.`
    : "Accept your workspace invitation on OrbitFlow.";

  return (
    <AuthCardLayout
      title="Accept workspace invitation"
      subtitle={subtitle}
      icon={<TeamOutlined />}
      iconVariant="tinted"
      showBackToLogin
    >
      <Flex vertical gap={orbitflowSpacing.gutterMd}>
            {serverError && (
              <Alert
                type="error"
                showIcon
                title={serverError}
                closable
                onClose={() => setServerError(null)}
              />
            )}

            {userExists && invitation ? (
              <Flex vertical gap={orbitflowSpacing.gutterMd}>
                <div
                  style={{
                    padding: orbitflowSpacing.gutterMd,
                    borderRadius: orbitflowRadius.md,
                    backgroundColor: "var(--of-surface)",
                    border: "1px solid var(--of-border)",
                    display: "flex",
                    flexDirection: "column",
                    gap: orbitflowSpacing.gutterSm,
                  }}
                >
                  <Flex justify="space-between" align="center">
                    <Text
                      style={{
                        fontSize: 13,
                        color: "var(--of-on-surface-muted)",
                      }}
                    >
                      Organization
                    </Text>
                    <Text
                      style={{
                        fontSize: 14,
                        fontWeight: 600,
                        color: "var(--of-on-surface)",
                      }}
                    >
                      {resolvedOrgName}
                    </Text>
                  </Flex>
                  <Flex justify="space-between" align="center">
                    <Text
                      style={{
                        fontSize: 13,
                        color: "var(--of-on-surface-muted)",
                      }}
                    >
                      Email
                    </Text>
                    <Text
                      style={{ fontSize: 14, color: "var(--of-on-surface)" }}
                    >
                      {invitation.email}
                    </Text>
                  </Flex>
                  <Flex justify="space-between" align="center">
                    <Text
                      style={{
                        fontSize: 13,
                        color: "var(--of-on-surface-muted)",
                      }}
                    >
                      Assigned Role
                    </Text>
                    <StatusBadge status="INTERNAL" label={invitation.role} />
                  </Flex>
                  {invitation.workspace && (
                    <Flex justify="space-between" align="center">
                      <Text
                        style={{
                          fontSize: 13,
                          color: "var(--of-on-surface-muted)",
                        }}
                      >
                        Workspace
                      </Text>
                      <Text
                        style={{ fontSize: 14, color: "var(--of-on-surface)" }}
                      >
                        {invitation.workspace.name}
                      </Text>
                    </Flex>
                  )}
                </div>

                <AppButton
                  variant="primary"
                  size="large"
                  block
                  loading={acceptMutation.isPending}
                  onClick={() => void handleExistingAccountAccept()}
                  style={{
                    height: 40,
                    borderRadius: orbitflowRadius.sm,
                  }}
                >
                  Accept Invitation
                </AppButton>
              </Flex>
            ) : (
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  event.stopPropagation();
                  void form.handleSubmit();
                }}
                noValidate
              >
                <Flex vertical gap={orbitflowSpacing.gutterMd}>
                  {resolvedEmail && (
                    <AuthFormField label="Invited Email" htmlFor="invited-email">
                      <Input
                        id="invited-email"
                        size="large"
                        value={resolvedEmail}
                        disabled
                      />
                    </AuthFormField>
                  )}

                  <form.Field name="fullName">
                    {(field) => (
                      <AuthFormField
                        label="Full Name"
                        htmlFor={field.name}
                        errors={field.state.meta.errors}
                      >
                        <Input
                          id={field.name}
                          size="large"
                          autoComplete="name"
                          placeholder="Alex Rivera"
                          value={field.state.value}
                          onChange={(event) =>
                            field.handleChange(event.target.value)
                          }
                          onBlur={field.handleBlur}
                          status={
                            field.state.meta.errors.length > 0
                              ? "error"
                              : undefined
                          }
                        />
                      </AuthFormField>
                    )}
                  </form.Field>

                  <form.Field name="password">
                    {(field) => (
                      <AuthFormField
                        label="Password"
                        htmlFor={field.name}
                        errors={field.state.meta.errors}
                        extra={
                          <PasswordStrengthMeter
                            password={field.state.value}
                            helperText="Use 8+ chars with upper, lower, number & symbol"
                          />
                        }
                      >
                        <Input.Password
                          id={field.name}
                          size="large"
                          autoComplete="new-password"
                          placeholder="Create a password"
                          value={field.state.value}
                          onChange={(event) =>
                            field.handleChange(event.target.value)
                          }
                          onBlur={field.handleBlur}
                          status={
                            field.state.meta.errors.length > 0
                              ? "error"
                              : undefined
                          }
                        />
                      </AuthFormField>
                    )}
                  </form.Field>

                  <form.Field name="confirmPassword">
                    {(field) => (
                      <AuthFormField
                        label="Confirm Password"
                        htmlFor={field.name}
                        errors={field.state.meta.errors}
                      >
                        <Input.Password
                          id={field.name}
                          size="large"
                          autoComplete="new-password"
                          placeholder="Re-enter your password"
                          value={field.state.value}
                          onChange={(event) =>
                            field.handleChange(event.target.value)
                          }
                          onBlur={field.handleBlur}
                          status={
                            field.state.meta.errors.length > 0
                              ? "error"
                              : undefined
                          }
                        />
                      </AuthFormField>
                    )}
                  </form.Field>

                  <form.Subscribe
                    selector={(state) => [state.isSubmitting] as const}
                  >
                    {([isSubmitting]) => (
                      <AppButton
                        variant="primary"
                        htmlType="submit"
                        size="large"
                        block
                        loading={isSubmitting || acceptMutation.isPending}
                        style={{
                          height: 40,
                          marginTop: orbitflowSpacing.gutterXs,
                          borderRadius: orbitflowRadius.sm,
                        }}
                      >
                        Accept Invitation
                      </AppButton>
                    )}
                  </form.Subscribe>
                </Flex>
          </form>
        )}
      </Flex>
    </AuthCardLayout>
  );
}
