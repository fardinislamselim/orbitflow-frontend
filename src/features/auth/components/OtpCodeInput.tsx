"use client";

import type { InputRef } from "antd";
import { Flex, Input } from "antd";
import { useRef } from "react";
import { orbitflowColors, orbitflowRadius } from "@/theme/tokens";

interface OtpCodeInputProps {
  value: string;
  onChange: (nextValue: string) => void;
  disabled?: boolean;
  hasError?: boolean;
  length?: number;
}

const DIGIT_INDICES = [0, 1, 2, 3, 4, 5] as const;

export function OtpCodeInput({
  value,
  onChange,
  disabled = false,
  hasError = false,
  length = 6,
}: OtpCodeInputProps) {
  const inputRefs = useRef<Array<InputRef | null>>([]);
  const digits = DIGIT_INDICES.slice(0, length).map((idx) => value[idx] ?? "");

  const focusIndex = (index: number) => {
    const clamped = Math.max(0, Math.min(length - 1, index));
    inputRefs.current[clamped]?.focus();
  };

  const updateDigit = (index: number, char: string) => {
    const nextDigits = [...digits];
    nextDigits[index] = char;
    onChange(nextDigits.join(""));
  };

  const handleChange = (index: number, raw: string) => {
    const cleaned = raw.replace(/\D/g, "");
    if (!cleaned) {
      updateDigit(index, "");
      return;
    }

    if (cleaned.length > 1) {
      const nextDigits = [...digits];
      for (let i = 0; i < cleaned.length && index + i < length; i += 1) {
        nextDigits[index + i] = cleaned[i] ?? "";
      }
      onChange(nextDigits.join(""));
      focusIndex(Math.min(length - 1, index + cleaned.length));
      return;
    }

    updateDigit(index, cleaned);
    if (index < length - 1) {
      focusIndex(index + 1);
    }
  };

  const handleKeyDown = (
    index: number,
    event: React.KeyboardEvent<HTMLInputElement>,
  ) => {
    if (event.key === "Backspace") {
      if (digits[index]) {
        event.preventDefault();
        updateDigit(index, "");
        return;
      }
      if (index > 0) {
        event.preventDefault();
        updateDigit(index - 1, "");
        focusIndex(index - 1);
      }
    } else if (event.key === "ArrowLeft" && index > 0) {
      event.preventDefault();
      focusIndex(index - 1);
    } else if (event.key === "ArrowRight" && index < length - 1) {
      event.preventDefault();
      focusIndex(index + 1);
    }
  };

  const handlePaste = (event: React.ClipboardEvent<HTMLInputElement>) => {
    const pasted = event.clipboardData.getData("text").replace(/\D/g, "");
    if (!pasted) return;

    event.preventDefault();
    const sliced = pasted.slice(0, length);
    onChange(sliced);
    focusIndex(Math.min(length - 1, sliced.length));
  };

  return (
    <Flex justify="space-between" gap={8}>
      {DIGIT_INDICES.slice(0, length).map((index) => (
        <Input
          key={index}
          ref={(el) => {
            inputRefs.current[index] = el;
          }}
          value={digits[index]}
          inputMode="numeric"
          autoComplete={index === 0 ? "one-time-code" : "off"}
          maxLength={length}
          disabled={disabled}
          status={hasError ? "error" : undefined}
          aria-label={`Verification digit ${index + 1}`}
          onChange={(event) => handleChange(index, event.target.value)}
          onKeyDown={(event) => handleKeyDown(index, event)}
          onPaste={handlePaste}
          style={{
            width: 48,
            height: 48,
            textAlign: "center",
            fontSize: 18,
            fontWeight: 600,
            borderRadius: orbitflowRadius.md,
            color: orbitflowColors.light.onSurface,
          }}
        />
      ))}
    </Flex>
  );
}
