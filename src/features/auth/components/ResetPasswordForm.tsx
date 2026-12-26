"use client";

import { SyncOutlined } from "@ant-design/icons";
import { useForm } from "@tanstack/react-form";
import { Alert, App, Flex, Input } from "antd";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AppButton } from "@/components/ui";
import { parseApiError } from "@/lib/api/client";
import { orbitflowRadius, orbitflowSpacing } from "@/theme/tokens";
import {
  clearResetPasswordEmail,
  clearResetPasswordToken,
  getResetPasswordEmail,
  getResetPasswordToken,
  persistResetPasswordEmail,
} from "../api/auth.api";
import { useResetPasswordMutation } from "../hooks/use-auth";
import {
  type ResetPasswordFormValues,
  resetPasswordSchema,
} from "../schemas/auth.schema";
import { AuthCardLayout } from "./AuthCardLayout";
import { AuthFormField } from "./AuthFormField";
import { PasswordStrengthMeter } from "./PasswordStrengthMeter";

interface ResetPasswordFormProps {
  email?: string;
}

export function ResetPasswordForm({ email }: ResetPasswordFormProps) {
  const router = useRouter();
  const { message } = App.useApp();
  const [serverError, setServerError] = useState<string | null>(null);
  const [resolvedEmail, setResolvedEmail] = useState<string | undefined>(email);
  const [resolvedResetToken, setResolvedResetToken] = useState<
    string | undefined
  >(undefined);
  const resetPasswordMutation = useResetPasswordMutation();

  useEffect(() => {
    const storedToken = getResetPasswordToken();
    if (storedToken) {
      setResolvedResetToken(storedToken);
    }

    if (email) {
      persistResetPasswordEmail(email);
      setResolvedEmail(email);
      return;
    }

    const storedEmail = getResetPasswordEmail();
    if (storedEmail) {
      setResolvedEmail(storedEmail);
    }
  }, [email]);

  const defaultValues: ResetPasswordFormValues = {
    password: "",
    confirmPassword: "",
  };

  const form = useForm({
    defaultValues,
    validators: {
      onSubmit: resetPasswordSchema,
    },
    onSubmit: async ({ value }) => {
      if (!resolvedEmail || !resolvedResetToken) {
        setServerError(
          "Reset session expired or verification token is missing. Please restart from Forgot Password.",
        );
        return;
      }

      setServerError(null);
      try {
        await resetPasswordMutation.mutateAsync({
          email: resolvedEmail,
          resetToken: resolvedResetToken,
          password: value.password,
          confirmPassword: value.confirmPassword,
        });
        clearResetPasswordEmail();
        clearResetPasswordToken();
        message.success("Password reset successfully. Please sign in.");
        router.push("/login");
      } catch (error) {
        setServerError(parseApiError(error).message);
      }
    },
  });

  return (
    <AuthCardLayout
      title="Set a new password"
      subtitle="Must be at least 8 characters long."
      icon={<SyncOutlined />}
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
          {(!resolvedEmail || !resolvedResetToken) && (
            <Alert
              type="warning"
              showIcon
              title="Reset session not found. Please verify your OTP from Forgot Password first."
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

          <form.Field name="password">
            {(field) => (
              <AuthFormField
                label="New Password"
                htmlFor={field.name}
                errors={field.state.meta.errors}
                extra={<PasswordStrengthMeter password={field.state.value} />}
              >
                <Input.Password
                  id={field.name}
                  size="large"
                  autoComplete="new-password"
                  placeholder="Enter new password"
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

          <form.Field
            name="confirmPassword"
            validators={{
              onChangeListenTo: ["password"],
              onChange: ({ value, fieldApi }) => {
                if (!value) return undefined;
                return value !== fieldApi.form.getFieldValue("password")
                  ? "Passwords do not match"
                  : undefined;
              },
            }}
          >
            {(field) => (
              <AuthFormField
                label="Confirm New Password"
                htmlFor={field.name}
                errors={field.state.meta.errors}
              >
                <Input.Password
                  id={field.name}
                  size="large"
                  autoComplete="new-password"
                  placeholder="Re-enter new password"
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
              <AppButton
                variant="primary"
                htmlType="submit"
                size="large"
                block
                loading={isSubmitting || resetPasswordMutation.isPending}
                style={{
                  height: 40,
                  marginTop: orbitflowSpacing.gutterXs,
                  borderRadius: orbitflowRadius.sm,
                }}
              >
                Reset Password
              </AppButton>
            )}
          </form.Subscribe>
        </Flex>
      </form>
    </AuthCardLayout>
  );
}
