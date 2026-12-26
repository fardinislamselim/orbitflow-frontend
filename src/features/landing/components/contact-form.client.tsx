"use client";

import { type CSSProperties, type FormEvent, useState } from "react";
import { AppButton } from "@/components/ui";
import {
  orbitflowRadius,
  orbitflowSpacing,
  orbitflowTypography,
} from "@/theme/tokens";

const supportEmail = process.env.NEXT_PUBLIC_SUPPORT_EMAIL?.trim();

const fieldStyle: CSSProperties = {
  width: "100%",
  minHeight: 44,
  padding: "10px 12px",
  border: "1px solid var(--of-border)",
  borderRadius: orbitflowRadius.sm,
  backgroundColor: "var(--of-surface-card)",
  color: "var(--of-on-surface)",
  font: "inherit",
};

const labelStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: orbitflowSpacing.gutterXs,
  color: "var(--of-on-surface)",
  fontSize: orbitflowTypography.scale.bodyMdMedium.fontSize,
  fontWeight: orbitflowTypography.scale.bodyMdMedium.fontWeight,
};

export function ContactForm() {
  const [status, setStatus] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") ?? "").trim();
    const email = String(form.get("email") ?? "").trim();
    const topic = String(form.get("topic") ?? "").trim();
    const message = String(form.get("message") ?? "").trim();
    const body = `Name: ${name}\nEmail: ${email}\nTopic: ${topic}\n\n${message}`;

    if (supportEmail) {
      const subject = encodeURIComponent(`OrbitFlow support: ${topic}`);
      window.location.href = `mailto:${supportEmail}?subject=${subject}&body=${encodeURIComponent(body)}`;
      setStatus("Your email app opened. Please send the message there.");
      return;
    }

    try {
      await navigator.clipboard.writeText(body);
      setStatus(
        "Message copied. Nothing was sent; a support address is awaiting confirmation.",
      );
    } catch {
      setStatus(
        "Could not copy the message. Please copy your text manually; nothing was sent.",
      );
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      style={{
        display: "flex",
        flexDirection: "column",
        gap: orbitflowSpacing.gutterMd,
      }}
    >
      <div className="of-grid-2">
        <label htmlFor="contact-name" style={labelStyle}>
          Name
          <input
            id="contact-name"
            name="name"
            autoComplete="name"
            required
            maxLength={100}
            style={fieldStyle}
          />
        </label>
        <label htmlFor="contact-email" style={labelStyle}>
          Email
          <input
            id="contact-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            maxLength={254}
            style={fieldStyle}
          />
        </label>
      </div>
      <label htmlFor="contact-topic" style={labelStyle}>
        Topic
        <select
          id="contact-topic"
          name="topic"
          required
          defaultValue=""
          style={fieldStyle}
        >
          <option value="" disabled>
            Select a topic
          </option>
          <option value="Product question">Product question</option>
          <option value="Account support">Account support</option>
          <option value="Billing question">Billing question</option>
          <option value="Other">Other</option>
        </select>
      </label>
      <label htmlFor="contact-message" style={labelStyle}>
        Message
        <textarea
          id="contact-message"
          name="message"
          required
          minLength={10}
          maxLength={4000}
          rows={6}
          style={{ ...fieldStyle, resize: "vertical" }}
        />
      </label>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          gap: orbitflowSpacing.gutterMd,
        }}
      >
        <AppButton htmlType="submit" variant="primary" size="large">
          {supportEmail ? "Open email app" : "Copy message"}
        </AppButton>
        <p
          style={{
            color: "var(--of-on-surface-muted)",
            fontSize: orbitflowTypography.scale.labelSm.fontSize,
          }}
        >
          {supportEmail
            ? "Your email app will handle sending."
            : "No message is sent from this page yet."}
        </p>
      </div>
      <p
        role="status"
        aria-live="polite"
        style={{ color: "var(--of-on-surface-secondary)" }}
      >
        {status}
      </p>
    </form>
  );
}
