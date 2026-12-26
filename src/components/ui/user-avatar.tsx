"use client";

import { useEffect, useState } from "react";
import { orbitflowRadius, orbitflowTypography } from "@/theme/tokens";

export interface UserAvatarProps {
  src?: string | null;
  name?: string | null;
  size?: number;
}

function getInitials(value?: string | null): string {
  const trimmed = value?.trim();
  if (!trimmed) return "OF";
  const parts = trimmed.split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0]?.[0] ?? ""}${parts[1]?.[0] ?? ""}`.toUpperCase();
  }
  return trimmed.slice(0, 2).toUpperCase();
}

export function UserAvatar({ src, name, size = 32 }: UserAvatarProps) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [src]);

  const trimmedSrc = src?.trim() || null;
  const showImage = Boolean(trimmedSrc) && !imgError;

  return (
    <span
      style={{
        width: size,
        height: size,
        borderRadius: orbitflowRadius.full,
        backgroundColor: "var(--of-internal-bg)",
        color: "var(--of-internal-fg)",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize:
          size <= 28 ? 11 : orbitflowTypography.scale.labelSm.fontSize,
        fontWeight: 600,
        flexShrink: 0,
        overflow: "hidden",
      }}
    >
      {showImage ? (
        <img
          src={trimmedSrc ?? undefined}
          alt={name ? `${name} avatar` : "User avatar"}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            display: "block",
          }}
        />
      ) : (
        getInitials(name)
      )}
    </span>
  );
}
