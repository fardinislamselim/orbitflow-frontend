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
import { persistSetupSession } from "../api/auth.api";
import { useVerifyEmailMutation } from "../hooks/use-auth";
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

interface VerifyEmailFormProps {
  email?: string;
}

export function VerifyEmailForm({ email }: VerifyEmailFormProps) {
  const router = useRouter();
  const { message } = App.useApp();
  const [serverError, setServerError] = useState<string | null>(null);
  const [secondsLeft, setSecondsLeft] = useState<number>(OTP_VALIDITY_SECONDS);

  const verifyMutation = useVerifyEmailMutation();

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
      if (!email) {
        setServerError("Email address is missing. Please register again.");
        return;
      }

      setServerError(null);
      try {
        const res = await verifyMutation.mutateAsync({
          email,
          otp: value.otp,
        });
        const setupToken = res?.data?.setupToken;
        if (!setupToken) {
          setServerError(
            "Verification setup token missing. Please register again.",
          );
          return;
        }
        persistSetupSession(email, setupToken);
        message.success("Email verified! Now create your password.");
        router.push(`/set-password?email=${encodeURIComponent(email)}`);
      } catch (error) {
        setServerError(parseApiError(error).message);
      }
    },
  });

  const subtitle = email
    ? `We sent a 6-digit OTP to ${email}. Please verify within 10 minutes.`
    : "We sent a 6-digit OTP to your email address. Please verify within 10 minutes.";

  return (
    <AuthCardLayout
      title="Check your email"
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
              OTP expired. Please register again.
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
                  disabled={verifyMutation.isPending}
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
                loading={isSubmitting || verifyMutation.isPending}
                style={{
                  height: 40,
                  borderRadius: orbitflowRadius.sm,
                }}
              >
                Verify Email
              </AppButton>
            )}
          </form.Subscribe>
        </Flex>
      </form>
    </AuthCardLayout>
  );
}
