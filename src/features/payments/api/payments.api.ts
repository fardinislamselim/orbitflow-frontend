import { apiClient } from "@/lib/api/client";
import type { ApiResponse } from "@/types/api";

export interface SubscriptionInfo {
  organizationId: string;
  plan: "FREE" | "PRO";
  status: string;
  memberLimit: number;
  storageLimitMb: number;
  aiTokenLimit: number;
}

export interface PaymentVerifyResult {
  sessionId: string;
  verified: boolean;
  plan: "FREE" | "PRO";
  status: string;
}

export interface CheckoutResult {
  sessionId: string;
  plan: "FREE" | "PRO";
  checkoutUrl: string;
}

export const paymentsApi = {
  getSubscription(): Promise<ApiResponse<SubscriptionInfo>> {
    return apiClient<ApiResponse<SubscriptionInfo>>("/payments/subscription");
  },

  createCheckout(plan: "FREE" | "PRO"): Promise<ApiResponse<CheckoutResult>> {
    return apiClient<ApiResponse<CheckoutResult>>("/payments/checkout", {
      method: "POST",
      body: { plan },
    });
  },

  verifySession(sessionId: string): Promise<ApiResponse<PaymentVerifyResult>> {
    return apiClient<ApiResponse<PaymentVerifyResult>>(
      `/payments/verify/${encodeURIComponent(sessionId)}`,
    );
  },
};
