"use client";

import { AppButton, EmptyState } from "@/components/ui";

export default function ClientPortalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <EmptyState
      title="Unable to load Client Portal"
      description={
        error.message || "An unexpected error occurred while loading the client portal."
      }
      action={
        <AppButton variant="primary" onClick={reset}>
          Try Again
        </AppButton>
      }
    />
  );
}
