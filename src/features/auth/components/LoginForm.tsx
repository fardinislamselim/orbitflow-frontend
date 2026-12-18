"use client";

import { useForm } from "@tanstack/react-form";
import {
  Alert,
  App,
  Button,
  Checkbox,
  Divider,
  Flex,
  Input,
  Typography,
} from "antd";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { parseApiError } from "@/lib/api/client";
import {
  orbitflowColors,
  orbitflowRadius,
  orbitflowSpacing,
} from "@/theme/tokens";
import { useLoginMutation } from "../hooks/use-auth";
import { type LoginFormValues, loginSchema } from "../schemas/auth.schema";
import { AuthCardLayout } from "./AuthCardLayout";
import { AuthFormField } from "./AuthFormField";
import { GoogleAuthButton } from "./GoogleAuthButton";

const { Text } = Typography;

interface LoginFormProps {
  redirectTo?: string;
}

export function LoginForm({ redirectTo = "/dashboard" }: LoginFormProps) {
  const router = useRouter();
  const { message } = App.useApp();
  const [serverError, setServerError] = useState<string | null>(null);
  const loginMutation = useLoginMutation();

  const defaultValues: LoginFormValues = {
    email: "",
    password: "",
  };

  const form = useForm({
    defaultValues,
    validators: {
      onSubmit: loginSchema,
    },
    onSubmit: async ({ value }) => {
      setServerError(null);
      try {
        await loginMutation.mutateAsync({
          email: value.email.trim(),
          password: value.password,
          // rememberMe: value.rememberMe,
        });
        message.success("Signed in successfully");
        router.push(redirectTo);
      } catch (error) {
        setServerError(parseApiError(error).message);
      }
    },
  });

  return (
    <AuthCardLayout
      title="Welcome back"
      subtitle="Sign in to your workspace"
      iconVariant="brand"
      belowCard={
        <span>
          Don&apos;t have an account?{" "}
          <Link
            href="/register"
            style={{
              color: orbitflowColors.light.primary,
              fontWeight: 500,
            }}
          >
            Create one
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

          <form.Field name="password">
            {(field) => (
              <AuthFormField
                label="Password"
                htmlFor={field.name}
                errors={field.state.meta.errors}
              >
                <Input.Password
                  id={field.name}
                  size="large"
                  autoComplete="current-password"
                  placeholder="Enter your password"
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

          <Flex align="center" justify="space-between">
            {/* <form.Field name="rememberMe">
              {(field) => (
                <Checkbox
                  checked={field.state.value}
                  onChange={(event) => field.handleChange(event.target.checked)}
                >
                  <Text
                    style={{
                      fontSize: 13,
                      color: orbitflowColors.light.onSurfaceSecondary,
                    }}
                  >
                    Remember me
                  </Text>
                </Checkbox>
              )}
            </form.Field> */}

            <Link
              href="/forgot-password"
              style={{
                fontSize: 13,
                fontWeight: 500,
                color: orbitflowColors.light.primary,
              }}
            >
              Forgot password?
            </Link>
          </Flex>

          <form.Subscribe selector={(state) => [state.isSubmitting] as const}>
            {([isSubmitting]) => (
              <Button
                type="primary"
                htmlType="submit"
                size="large"
                block
                loading={isSubmitting || loginMutation.isPending}
                style={{
                  height: 40,
                  fontWeight: 500,
                  borderRadius: orbitflowRadius.sm,
                }}
              >
                Sign In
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
        label="Continue with Google"
        disabled={loginMutation.isPending}
        redirectTo={redirectTo}
        onError={setServerError}
      />
    </AuthCardLayout>
  );
}
