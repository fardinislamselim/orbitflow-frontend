"use client";

import { AppButton, EmptyState } from "@/components/ui";

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <EmptyState
      title="Unable to load Dashboard"
      description={
        error.message || "An unexpected error occurred while loading your dashboard."
      }
      action={
        <AppButton variant="primary" onClick={reset}>
          Try Again
        </AppButton>
      }
    />
  );
}
