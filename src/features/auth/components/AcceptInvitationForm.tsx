"use client";

import { TeamOutlined } from "@ant-design/icons";
import { useForm } from "@tanstack/react-form";
import { Alert, App, Button, Flex, Input } from "antd";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { parseApiError } from "@/lib/api/client";
import { orbitflowRadius, orbitflowSpacing } from "@/theme/tokens";
import { useAcceptInvitationMutation } from "../hooks/use-auth";
import {
  type AcceptInvitationFormValues,
  acceptInvitationSchema,
} from "../schemas/auth.schema";
import { AuthCardLayout } from "./AuthCardLayout";
import { AuthFormField } from "./AuthFormField";
import { PasswordStrengthMeter } from "./PasswordStrengthMeter";

interface AcceptInvitationFormProps {
  token?: string;
  email?: string;
  organizationName?: string;
}

export function AcceptInvitationForm({
  token,
  email,
  organizationName,
}: AcceptInvitationFormProps) {
  const router = useRouter();
  const { message } = App.useApp();
  const [serverError, setServerError] = useState<string | null>(null);
  const acceptMutation = useAcceptInvitationMutation();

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
        await acceptMutation.mutateAsync({
          token,
          fullName: value.fullName.trim(),
          password: value.password,
        });
        message.success("Invitation accepted! Welcome to OrbitFlow.");
        router.push("/dashboard");
      } catch (error) {
        setServerError(parseApiError(error).message);
      }
    },
  });

  const subtitle = organizationName
    ? `Complete your profile to join ${organizationName}.`
    : "Complete your profile to accept your workspace invitation.";

  return (
    <AuthCardLayout
      title="Accept workspace invitation"
      subtitle={subtitle}
      icon={<TeamOutlined />}
      iconVariant="tinted"
      showBackToLogin
    >
      <form
        onSubmit={(event) => {
          event.preventDefault();
          event.stopPropagation();
          void form.handleSubmit();
        }}
        noValidate
      >
        <Flex vertical gap={orbitflowSpacing.gutterMd}>
          {!token && (
            <Alert
              type="warning"
              showIcon
              title="Invitation token was not found in the URL."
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

          {email && (
            <AuthFormField label="Invited Email" htmlFor="invited-email">
              <Input id="invited-email" size="large" value={email} disabled />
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
                  onChange={(event) => field.handleChange(event.target.value)}
                  onBlur={field.handleBlur}
                  status={
                    field.state.meta.errors.length > 0 ? "error" : undefined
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
                    helperText="Use 8+ chars with uppercase & symbol"
                  />
                }
              >
                <Input.Password
                  id={field.name}
                  size="large"
                  autoComplete="new-password"
                  placeholder="Create a password"
                  value={field.state.value}
                  onChange={(event) => field.handleChange(event.target.value)}
                  onBlur={field.handleBlur}
                  status={
                    field.state.meta.errors.length > 0 ? "error" : undefined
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
                  onChange={(event) => field.handleChange(event.target.value)}
                  onBlur={field.handleBlur}
                  status={
                    field.state.meta.errors.length > 0 ? "error" : undefined
                  }
                />
              </AuthFormField>
            )}
          </form.Field>

          <form.Subscribe selector={(state) => [state.isSubmitting] as const}>
            {([isSubmitting]) => (
              <Button
                type="primary"
                htmlType="submit"
                size="large"
                block
                loading={isSubmitting || acceptMutation.isPending}
                style={{
                  height: 40,
                  marginTop: orbitflowSpacing.gutterXs,
                  fontWeight: 500,
                  borderRadius: orbitflowRadius.sm,
                }}
              >
                Accept Invitation
              </Button>
            )}
          </form.Subscribe>
        </Flex>
      </form>
    </AuthCardLayout>
  );
}
