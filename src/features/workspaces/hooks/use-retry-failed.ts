"use client";

import { useQueryClient } from "@tanstack/react-query";

/**
 * Loads again everything on screen that failed. When the server was down, the
 * user's role failed too, and the page is not complete without it.
 */
export function useRetryFailed(): () => void {
  const queryClient = useQueryClient();
  return () => {
    void queryClient.refetchQueries({
      type: "active",
      predicate: (query) => query.state.status === "error",
    });
  };
}
