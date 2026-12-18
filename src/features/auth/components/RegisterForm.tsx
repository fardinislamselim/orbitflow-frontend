"use client";

import { useForm } from "@tanstack/react-form";
import { Alert, App, Button, Divider, Flex, Input } from "antd";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { parseApiError } from "@/lib/api/client";
import {
  orbitflowColors,
  orbitflowRadius,
  orbitflowSpacing,
} from "@/theme/tokens";
import { useRegisterMutation } from "../hooks/use-auth";
import {
  type RegisterFormValues,
  registerSchema,
} from "../schemas/auth.schema";
import { AuthCardLayout } from "./AuthCardLayout";
import { AuthFormField } from "./AuthFormField";
import { GoogleAuthButton } from "./GoogleAuthButton";
import { PasswordStrengthMeter } from "./PasswordStrengthMeter";

export function RegisterForm() {
  const router = useRouter();
  const { message } = App.useApp();
  const [serverError, setServerError] = useState<string | null>(null);
  const registerMutation = useRegisterMutation();

  const defaultValues: RegisterFormValues = {
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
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
          password: value.password,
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
              color: orbitflowColors.light.primary,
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
              <Button
                type="primary"
                htmlType="submit"
                size="large"
                block
                loading={isSubmitting || registerMutation.isPending}
                style={{
                  height: 40,
                  marginTop: orbitflowSpacing.gutterXs,
                  fontWeight: 500,
                  borderRadius: orbitflowRadius.sm,
                }}
              >
                Create Account
              </Button>
            )}
          </form.Subscribe>
        </Flex>
      </form>

      <Divider
        plain
        style={{
          margin: `${orbitflowSpacing.gutterLg}px 0`,
          fontSize: 12,
          color: orbitflowColors.light.onSurfaceMuted,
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
