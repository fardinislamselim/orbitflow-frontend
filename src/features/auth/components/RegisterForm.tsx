"use client";

import { useForm } from "@tanstack/react-form";
import { Alert, App, Divider, Flex, Input } from "antd";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AppButton } from "@/components/ui";
import { parseApiError } from "@/lib/api/client";
import { orbitflowRadius, orbitflowSpacing } from "@/theme/tokens";
import { useRegisterMutation } from "../hooks/use-auth";
import {
  type RegisterFormValues,
  registerSchema,
} from "../schemas/auth.schema";
import { AuthCardLayout } from "./AuthCardLayout";
import { AuthFormField } from "./AuthFormField";
import { GoogleAuthButton } from "./GoogleAuthButton";

export function RegisterForm() {
  const router = useRouter();
  const { message } = App.useApp();
  const [serverError, setServerError] = useState<string | null>(null);
  const registerMutation = useRegisterMutation();

  const defaultValues: RegisterFormValues = {
    fullName: "",
    email: "",
  };

  const form = useForm({
    defaultValues,
    validators: {
      onSubmit: registerSchema,
    },
    onSubmit: async ({ value }) => {
      setServerError(null);
      const normalizedEmail = value.email.trim();
      try {
        const res = await registerMutation.mutateAsync({
          name: value.fullName.trim(),
          email: normalizedEmail,
        });

        if (res?.data?.requiresEmailVerification !== false) {
          message.success("Account created! Check your email for the code.");
          router.push(
            `/verify-email?email=${encodeURIComponent(normalizedEmail)}`,
          );
          return;
        }

        message.success("Account created successfully");
        router.push("/dashboard");
      } catch (error) {
        setServerError(parseApiError(error).message);
      }
    },
  });

  return (
    <AuthCardLayout
      title="Create your account"
      subtitle="Start managing teams and clients in minutes"
      iconVariant="brand"
      belowCard={
        <span>
          Already have an account?{" "}
          <Link
            href="/login"
            style={{
              color: "var(--of-primary)",
              fontWeight: 500,
            }}
          >
            Sign in
          </Link>
        </span>
      }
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

          <form.Field name="email">
            {(field) => (
              <AuthFormField
                label="Work Email"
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
              <AppButton
                variant="primary"
                htmlType="submit"
                size="large"
                block
                loading={isSubmitting || registerMutation.isPending}
                style={{
                  height: 40,
                  marginTop: orbitflowSpacing.gutterXs,
                  borderRadius: orbitflowRadius.sm,
                }}
              >
                Continue
              </AppButton>
            )}
          </form.Subscribe>
        </Flex>
      </form>

      <Divider
        plain
        style={{
          margin: `${orbitflowSpacing.gutterLg}px 0`,
          fontSize: 12,
          color: "var(--of-on-surface-muted)",
        }}
      >
        or
      </Divider>

      <GoogleAuthButton
        label="Sign up with Google"
        disabled={registerMutation.isPending}
        onError={setServerError}
      />
    </AuthCardLayout>
  );
}
