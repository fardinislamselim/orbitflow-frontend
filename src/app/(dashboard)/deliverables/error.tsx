"use client";

import { AppButton, EmptyState } from "@/components/ui";

export default function DeliverablesError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <EmptyState
      title="Unable to load Deliverables"
      description={
        error.message || "An unexpected error occurred while loading deliverables."
      }
      action={
        <AppButton variant="primary" onClick={reset}>
          Try Again
        </AppButton>
      }
    />
  );
}
