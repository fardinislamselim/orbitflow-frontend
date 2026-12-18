"use client";

import { KeyOutlined } from "@ant-design/icons";
import { useForm } from "@tanstack/react-form";
import { Alert, App, Button, Flex, Input } from "antd";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { parseApiError } from "@/lib/api/client";
import { orbitflowRadius, orbitflowSpacing } from "@/theme/tokens";
import { persistResetPasswordEmail } from "../api/auth.api";
import { useForgotPasswordMutation } from "../hooks/use-auth";
import {
  type ForgotPasswordFormValues,
  forgotPasswordSchema,
} from "../schemas/auth.schema";
import { AuthCardLayout } from "./AuthCardLayout";
import { AuthFormField } from "./AuthFormField";

export function ForgotPasswordForm() {
  const router = useRouter();
  const { message } = App.useApp();
  const [serverError, setServerError] = useState<string | null>(null);
  const forgotPasswordMutation = useForgotPasswordMutation();

  const defaultValues: ForgotPasswordFormValues = {
    email: "",
  };

  const form = useForm({
    defaultValues,
    validators: {
      onSubmit: forgotPasswordSchema,
    },
    onSubmit: async ({ value }) => {
      setServerError(null);
      const email = value.email.trim();
      try {
        await forgotPasswordMutation.mutateAsync({ email });
        persistResetPasswordEmail(email);
        message.success("Verification OTP sent to your email");
        router.push(`/verify-reset-otp?email=${encodeURIComponent(email)}`);
      } catch (error) {
        setServerError(parseApiError(error).message);
      }
    },
  });

  return (
    <AuthCardLayout
      title="Reset your password"
      subtitle="Enter your work email and we'll send you a verification OTP."
      icon={<KeyOutlined />}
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
          {serverError && (
            <Alert
              type="error"
              showIcon
              title={serverError}
              closable
              onClose={() => setServerError(null)}
            />
          )}

          <form.Field name="email">
            {(field) => (
              <AuthFormField
                label="Email address"
                htmlFor={field.name}
                errors={field.state.meta.errors}
              >
                <Input
                  id={field.name}
                  type="email"
                  size="large"
                  autoComplete="email"
                  placeholder="alex@devforge.studio"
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
                loading={isSubmitting || forgotPasswordMutation.isPending}
                style={{
                  height: 40,
                  marginTop: orbitflowSpacing.gutterXs,
                  fontWeight: 500,
                  borderRadius: orbitflowRadius.sm,
                }}
              >
                Send Reset OTP
              </Button>
            )}
          </form.Subscribe>
        </Flex>
      </form>
    </AuthCardLayout>
  );
}
