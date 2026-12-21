"use client";

import { AppButton, EmptyState } from "@/components/ui";

export default function WorkspacesError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <EmptyState
      title="Unable to load Workspaces"
      description={
        error.message || "An unexpected error occurred while loading workspaces."
      }
      action={
        <AppButton variant="primary" onClick={reset}>
          Try Again
        </AppButton>
      }
    />
  );
}
