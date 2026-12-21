"use client";

import { AppButton, EmptyState } from "@/components/ui";

export default function NotificationsError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <EmptyState
      title="Unable to load Notifications"
      description={
        error.message || "An unexpected error occurred while loading notifications."
      }
      action={
        <AppButton variant="primary" onClick={reset}>
          Try Again
        </AppButton>
      }
    />
  );
}
