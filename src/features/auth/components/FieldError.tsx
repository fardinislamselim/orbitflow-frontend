"use client";

import { Typography } from "antd";
import { orbitflowSpacing } from "@/theme/tokens";

const { Text } = Typography;

export function getFieldErrorMessage(
  errors: readonly unknown[],
): string | undefined {
  for (const error of errors) {
    if (typeof error === "string" && error.trim().length > 0) {
      return error;
    }
    if (
      typeof error === "object" &&
      error !== null &&
      "message" in error &&
      typeof (error as { message: unknown }).message === "string"
    ) {
      return (error as { message: string }).message;
    }
  }
  return undefined;
}

interface FieldErrorProps {
  errors: readonly unknown[];
}

export function FieldError({ errors }: FieldErrorProps) {
  const message = getFieldErrorMessage(errors);
  if (!message) {
    return null;
  }

  return (
    <Text
      type="danger"
      style={{
        display: "block",
        fontSize: 12,
        lineHeight: "16px",
        marginTop: orbitflowSpacing.gutterXs,
      }}
    >
      {message}
    </Text>
  );
}
