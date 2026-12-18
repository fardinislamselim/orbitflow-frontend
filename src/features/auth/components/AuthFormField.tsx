"use client";

import { Typography } from "antd";
import type { ReactNode } from "react";
import { orbitflowColors } from "@/theme/tokens";
import { FieldError } from "./FieldError";

const { Text } = Typography;

interface AuthFormFieldProps {
  label: string;
  htmlFor?: string;
  errors?: readonly unknown[];
  extra?: ReactNode;
  children: ReactNode;
}

export function AuthFormField({
  label,
  htmlFor,
  errors = [],
  extra,
  children,
}: AuthFormFieldProps) {
  return (
    <div>
      <label
        htmlFor={htmlFor}
        style={{
          display: "block",
          marginBottom: 6,
          fontSize: 13,
          fontWeight: 500,
          lineHeight: "18px",
          color: orbitflowColors.light.onSurface,
        }}
      >
        <Text
          style={{
            fontSize: 13,
            fontWeight: 500,
            color: orbitflowColors.light.onSurface,
          }}
        >
          {label}
        </Text>
      </label>
      {children}
      {extra}
      <FieldError errors={errors} />
    </div>
  );
}
