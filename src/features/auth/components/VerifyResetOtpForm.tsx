"use client";

import { ArrowLeftOutlined, MailOutlined } from "@ant-design/icons";
import { useForm } from "@tanstack/react-form";
import { Alert, App, Flex, Typography } from "antd";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AppButton } from "@/components/ui";
import { parseApiError } from "@/lib/api/client";
import { orbitflowRadius, orbitflowSpacing } from "@/theme/tokens";
import {
  getResetPasswordEmail,
  persistResetPasswordEmail,
  persistResetPasswordToken,
} from "../api/auth.api";
import { useVerifyResetOtpMutation } from "../hooks/use-auth";
import {
  type VerifyResetOtpFormValues,
  verifyResetOtpSchema,
} from "../schemas/auth.schema";
import { AuthCardLayout } from "./AuthCardLayout";
import { FieldError } from "./FieldError";
import { OtpCodeInput } from "./OtpCodeInput";

const { Text } = Typography;

const OTP_VALIDITY_SECONDS = 5 * 60;
const EXPIRY_STORAGE_PREFIX = "orbitflow_reset_otp_expiry:";

function getOrCreateExpiryMs(emailKey: string): number {
  if (typeof window === "undefined") {
    return Date.now() + OTP_VALIDITY_SECONDS * 1000;
  }
  const storageKey = `${EXPIRY_STORAGE_PREFIX}${emailKey}`;
  const raw = window.sessionStorage.getItem(storageKey);
  const parsed = raw ? Number(raw) : NaN;
  if (Number.isFinite(parsed) && parsed > Date.now()) {
    return parsed;
  }
  const nextExpiry = Date.now() + OTP_VALIDITY_SECONDS * 1000;
  window.sessionStorage.setItem(storageKey, String(nextExpiry));
  return nextExpiry;
}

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
    const emailKey = (resolvedEmail ?? "default").toLowerCase();
    const expiryMs = getOrCreateExpiryMs(emailKey);

    const updateRemaining = () => {
      const remaining = Math.max(0, Math.ceil((expiryMs - Date.now()) / 1000));
      setSecondsLeft(remaining);
    };

    updateRemaining();
    const timer = window.setInterval(updateRemaining, 1000);

    return () => window.clearInterval(timer);
  }, [resolvedEmail]);

  const defaultValues: VerifyResetOtpFormValues = {
    otp: "",
  };

  const form = useForm({
    defaultValues,
    validators: {
      onSubmit: verifyResetOtpSchema,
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
        const res = await verifyResetOtpMutation.mutateAsync({
          email: resolvedEmail,
          otp: value.otp,
        });
        const resetToken = res?.data?.resetToken;
        if (!resetToken) {
          setServerError(
            "Reset verification token missing. Please request a new OTP.",
          );
          return;
        }
        persistResetPasswordEmail(resolvedEmail);
        persistResetPasswordToken(resetToken);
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
                color: "var(--of-on-surface-muted)",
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
                color: "var(--of-error-fg)",
              }}
            >
              OTP expired.{" "}
              <Link
                href="/forgot-password"
                style={{
                  color: "var(--of-primary)",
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
              color: "var(--of-on-surface-secondary)",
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
              <AppButton
                variant="primary"
                htmlType="submit"
                size="large"
                block
                loading={isSubmitting || verifyResetOtpMutation.isPending}
                style={{
                  height: 40,
                  borderRadius: orbitflowRadius.sm,
                }}
              >
                Verify OTP
              </AppButton>
            )}
          </form.Subscribe>
        </Flex>
      </form>
    </AuthCardLayout>
  );
}
