"use client";

import { ArrowLeftOutlined, MailOutlined } from "@ant-design/icons";
import { useForm } from "@tanstack/react-form";
import { Alert, App, Button, Flex, Typography } from "antd";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { parseApiError } from "@/lib/api/client";
import {
  orbitflowColors,
  orbitflowRadius,
  orbitflowSpacing,
} from "@/theme/tokens";
import {
  getResetPasswordEmail,
  persistResetPasswordEmail,
} from "../api/auth.api";
import { useVerifyResetOtpMutation } from "../hooks/use-auth";
import {
  type VerifyEmailFormValues,
  verifyEmailSchema,
} from "../schemas/auth.schema";
import { AuthCardLayout } from "./AuthCardLayout";
import { FieldError } from "./FieldError";
import { OtpCodeInput } from "./OtpCodeInput";

const { Text } = Typography;

const OTP_VALIDITY_SECONDS = 10 * 60;

function formatCountdown(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

interface VerifyResetOtpFormProps {
  email?: string;
}

export function VerifyResetOtpForm({ email }: VerifyResetOtpFormProps) {
  const router = useRouter();
  const { message } = App.useApp();
  const [serverError, setServerError] = useState<string | null>(null);
  const [resolvedEmail, setResolvedEmail] = useState<string | undefined>(email);
  const [secondsLeft, setSecondsLeft] = useState<number>(OTP_VALIDITY_SECONDS);

  const verifyResetOtpMutation = useVerifyResetOtpMutation();

  useEffect(() => {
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

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => window.clearInterval(timer);
  }, []);

  const defaultValues: VerifyEmailFormValues = {
    otp: "",
  };

  const form = useForm({
    defaultValues,
    validators: {
      onSubmit: verifyEmailSchema,
    },
    onSubmit: async ({ value }) => {
      if (!resolvedEmail) {
        setServerError(
          "Email session not found. Please start from Forgot Password.",
        );
        return;
      }

      setServerError(null);
      try {
        await verifyResetOtpMutation.mutateAsync({
          email: resolvedEmail,
          otp: value.otp,
        });
        persistResetPasswordEmail(resolvedEmail);
        message.success("OTP verified. Please set your new password.");
        router.push(
          `/reset-password?email=${encodeURIComponent(resolvedEmail)}`,
        );
      } catch (error) {
        setServerError(parseApiError(error).message);
      }
    },
  });

  const subtitle = resolvedEmail
    ? `We sent a 6-digit OTP to ${resolvedEmail}. Please verify within 10 minutes.`
    : "We sent a 6-digit OTP to your email address. Please verify within 10 minutes.";

  return (
    <AuthCardLayout
      title="Verify reset OTP"
      subtitle={subtitle}
      icon={<MailOutlined />}
      iconVariant="tinted"
      cardFooter={
        <Flex align="center" justify="space-between" gap={8} wrap="wrap">
          {secondsLeft > 0 ? (
            <Text
              style={{
                fontSize: 13,
                color: orbitflowColors.light.onSurfaceMuted,
                fontVariantNumeric: "tabular-nums",
              }}
            >
              Verify within {formatCountdown(secondsLeft)}
            </Text>
          ) : (
            <Text
              style={{
                fontSize: 13,
                fontWeight: 500,
                color: orbitflowColors.light.onErrorContainer,
              }}
            >
              OTP expired.{" "}
              <Link
                href="/forgot-password"
                style={{
                  color: orbitflowColors.light.primary,
                  textDecoration: "underline",
                }}
              >
                Request again
              </Link>
            </Text>
          )}

          <Link
            href="/login"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              fontSize: 13,
              fontWeight: 500,
              color: orbitflowColors.light.onSurfaceSecondary,
            }}
          >
            <ArrowLeftOutlined style={{ fontSize: 12 }} />
            <span>Back to Login</span>
          </Link>
        </Flex>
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
        <Flex vertical gap={orbitflowSpacing.gutterLg}>
          {!resolvedEmail && (
            <Alert
              type="warning"
              showIcon
              title="Email session not found. Please request an OTP from Forgot Password first."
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

          <form.Field name="otp">
            {(field) => (
              <div>
                <OtpCodeInput
                  value={field.state.value}
                  onChange={(nextValue) => field.handleChange(nextValue)}
                  disabled={verifyResetOtpMutation.isPending}
                  hasError={field.state.meta.errors.length > 0}
                />
                <FieldError errors={field.state.meta.errors} />
              </div>
            )}
          </form.Field>

          <form.Subscribe selector={(state) => [state.isSubmitting] as const}>
            {([isSubmitting]) => (
              <Button
                type="primary"
                htmlType="submit"
                size="large"
                block
                loading={isSubmitting || verifyResetOtpMutation.isPending}
                style={{
                  height: 40,
                  fontWeight: 500,
                  borderRadius: orbitflowRadius.sm,
                }}
              >
                Verify OTP
              </Button>
            )}
          </form.Subscribe>
        </Flex>
      </form>
    </AuthCardLayout>
  );
}
