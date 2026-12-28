"use client";

import { useForm } from "@tanstack/react-form";
import { Alert, App, Divider, Flex, Input } from "antd";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { z } from "zod";

import { AppButton } from "@/components/ui";
import { parseApiError } from "@/lib/api/client";
import { orbitflowRadius, orbitflowSpacing } from "@/theme/tokens";

import { useRegisterMutation } from "../hooks/use-auth";
import { passwordPolicySchema, registerSchema } from "../schemas/auth.schema";

import { AuthCardLayout } from "./AuthCardLayout";
import { AuthFormField } from "./AuthFormField";
import { GoogleAuthButton } from "./GoogleAuthButton";
import { PasswordStrengthMeter } from "./PasswordStrengthMeter";

const registerFormSchema = registerSchema
  .extend({
    email: z.string().trim().pipe(z.email("Enter a valid work email address")),
    password: passwordPolicySchema,
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export function RegisterForm() {
  const router = useRouter();
  const { message } = App.useApp();

  const [serverError, setServerError] = useState<string | null>(null);

  const registerMutation = useRegisterMutation();

  const form = useForm({
    defaultValues: {
      fullName: "",
      email: "",
      password: "",
      confirmPassword: "",
    },

    validators: {
      onSubmit: registerFormSchema,
    },

    onSubmit: async ({ value }) => {
      setServerError(null);

      const normalizedEmail = value.email.trim().toLowerCase();

      try {
        const payload = {
          name: value.fullName.trim(),
          email: normalizedEmail,
          password: value.password,
        };
        const res = await registerMutation.mutateAsync(payload);

        if (res?.data?.requiresEmailVerification !== false) {
          message.success(
            "Account created! Check your email for the verification code.",
          );

          router.push(
            `/verify-email?email=${encodeURIComponent(normalizedEmail)}`,
          );

          return;
        }

        message.success("Account created successfully!");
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

          if (!registerMutation.isPending) {
            void form.handleSubmit().catch((error: unknown) => {
              setServerError(parseApiError(error).message);
            });
          }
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

          {/* Full Name */}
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
                  onChange={(event) => {
                    field.handleChange(event.target.value);
                    setServerError(null);
                  }}
                  onBlur={field.handleBlur}
                  status={
                    field.state.meta.errors.length > 0 ? "error" : undefined
                  }
                />
              </AuthFormField>
            )}
          </form.Field>

          {/* Email */}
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
                  onChange={(event) => {
                    field.handleChange(event.target.value);
                    setServerError(null);
                  }}
                  onBlur={field.handleBlur}
                  status={
                    field.state.meta.errors.length > 0 ? "error" : undefined
                  }
                />
              </AuthFormField>
            )}
          </form.Field>

          {/* Password */}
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
                  onChange={(event) => {
                    field.handleChange(event.target.value);
                    setServerError(null);
                  }}
                  onBlur={field.handleBlur}
                  status={
                    field.state.meta.errors.length > 0 ? "error" : undefined
                  }
                />
              </AuthFormField>
            )}
          </form.Field>

          {/* Confirm Password */}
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
              onSubmit: ({ value, fieldApi }) => {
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
                  onChange={(event) => {
                    field.handleChange(event.target.value);
                    setServerError(null);
                  }}
                  onBlur={field.handleBlur}
                  status={
                    field.state.meta.errors.length > 0 ? "error" : undefined
                  }
                />
              </AuthFormField>
            )}
          </form.Field>

          {/* Submit */}
          <form.Subscribe selector={(state) => [state.isSubmitting] as const}>
            {([isSubmitting]) => (
              <AppButton
                variant="primary"
                htmlType="submit"
                size="large"
                block
                disabled={isSubmitting || registerMutation.isPending}
                loading={isSubmitting || registerMutation.isPending}
                style={{
                  height: 40,
                  marginTop: orbitflowSpacing.gutterXs,
                  borderRadius: orbitflowRadius.sm,
                }}
              >
                Create Account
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
