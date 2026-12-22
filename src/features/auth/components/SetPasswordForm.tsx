"use client";

import { LockOutlined } from "@ant-design/icons";
import { useForm } from "@tanstack/react-form";
import { Alert, App, Flex, Input } from "antd";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AppButton } from "@/components/ui";
import { parseApiError } from "@/lib/api/client";
import { orbitflowRadius, orbitflowSpacing } from "@/theme/tokens";
import { clearSetupSession, getSetupSession } from "../api/auth.api";
import { useSetPasswordMutation } from "../hooks/use-auth";
import {
  type ResetPasswordFormValues,
  resetPasswordSchema,
} from "../schemas/auth.schema";
import { AuthCardLayout } from "./AuthCardLayout";
import { AuthFormField } from "./AuthFormField";
import { PasswordStrengthMeter } from "./PasswordStrengthMeter";

interface SetPasswordFormProps {
  email?: string;
}

export function SetPasswordForm({ email }: SetPasswordFormProps) {
  const router = useRouter();
  const { message } = App.useApp();
  const [serverError, setServerError] = useState<string | null>(null);
  const [resolvedEmail, setResolvedEmail] = useState<string | undefined>(email);
  const [setupToken, setSetupToken] = useState<string | undefined>(undefined);
  const setPasswordMutation = useSetPasswordMutation();

  useEffect(() => {
    const stored = getSetupSession();
    if (stored.setupToken) {
      setSetupToken(stored.setupToken);
    }
    if (!email && stored.email) {
      setResolvedEmail(stored.email);
    } else if (email) {
      setResolvedEmail(email);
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
      if (!resolvedEmail || !setupToken) {
        setServerError(
          "Verification session expired or missing. Please register again or use Forgot Password.",
        );
        return;
      }

      setServerError(null);
      try {
        await setPasswordMutation.mutateAsync({
          email: resolvedEmail,
          setupToken,
          password: value.password,
          confirmPassword: value.confirmPassword,
        });
        clearSetupSession();
        message.success("Account setup complete! Welcome to OrbitFlow.");
        router.push("/dashboard");
      } catch (error) {
        setServerError(parseApiError(error).message);
      }
    },
  });

  return (
    <AuthCardLayout
      title="Create your password"
      subtitle="Set a strong password to complete your account setup."
      icon={<LockOutlined />}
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
          {(!resolvedEmail || !setupToken) && (
            <Alert
              type="warning"
              showIcon
              title="Verification session not found. Please verify your email OTP first."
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
                  placeholder="Create a strong password"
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
              <AppButton
                variant="primary"
                htmlType="submit"
                size="large"
                block
                loading={isSubmitting || setPasswordMutation.isPending}
                style={{
                  height: 40,
                  marginTop: orbitflowSpacing.gutterXs,
                  borderRadius: orbitflowRadius.sm,
                }}
              >
                Complete Setup
              </AppButton>
            )}
          </form.Subscribe>
        </Flex>
      </form>
    </AuthCardLayout>
  );
}
