"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query/query-keys";
import { paymentsApi } from "../api/payments.api";

export function useSubscriptionQuery() {
  return useQuery({
    queryKey: queryKeys.payments.plans(),
    queryFn: () => paymentsApi.getSubscription(),
    select: (res) => res?.data ?? null,
  });
}

export function useBillingHistoryQuery(params?: {
  page?: number;
  limit?: number;
}) {
  return useQuery({
    queryKey: [...queryKeys.payments.all, "history", params] as const,
    queryFn: () => paymentsApi.getBillingHistory(params),
    retry: false,
  });
}

export function useVerifyPaymentSessionQuery(sessionId?: string) {
  return useQuery({
    queryKey: [...queryKeys.payments.all, "verify", sessionId ?? ""] as const,
    queryFn: () => paymentsApi.verifySession(sessionId ?? ""),
    select: (res) => res?.data ?? null,
    enabled: Boolean(sessionId && sessionId.trim().length > 0),
    retry: false,
  });
}

export function useCheckoutMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (plan: "FREE" | "PRO") => paymentsApi.createCheckout(plan),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.payments.all });
    },
  });
}

export function usePortalSessionMutation() {
  return useMutation({
    mutationFn: () => paymentsApi.createPortalSession(),
  });
}
