import { apiClient } from "@/lib/api/client";
import type { ApiResponse, PaginationMeta } from "@/types/api";

export interface SubscriptionInfo {
  organizationId: string;
  plan: "FREE" | "PRO";
  status: string;
  currentPeriodStart?: string | null;
  currentPeriodEnd?: string | null;
  cancelAtPeriodEnd?: boolean;
  memberLimit: number;
  storageLimitMb: number;
  aiTokenLimit: number;
  activeSeats?: number;
  hasStripeCustomer?: boolean;
}

export interface BillingHistoryItem {
  id: string;
  createdAt: string;
  amount: number;
  currency: string;
  status: string;
  invoiceUrl: string | null;
  description: string;
}

export interface PortalSessionResult {
  url: string;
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

  getBillingHistory(params?: {
    page?: number;
    limit?: number;
  }): Promise<ApiResponse<BillingHistoryItem[]> & { meta?: PaginationMeta }> {
    return apiClient<
      ApiResponse<BillingHistoryItem[]> & { meta?: PaginationMeta }
    >("/payments/history", {
      query: params,
    });
  },

  createCheckout(plan: "FREE" | "PRO"): Promise<ApiResponse<CheckoutResult>> {
    return apiClient<ApiResponse<CheckoutResult>>("/payments/checkout", {
      method: "POST",
      body: { plan },
    });
  },

  createPortalSession(): Promise<ApiResponse<PortalSessionResult>> {
    return apiClient<ApiResponse<PortalSessionResult>>("/payments/portal", {
      method: "POST",
    });
  },

  verifySession(sessionId: string): Promise<ApiResponse<PaymentVerifyResult>> {
    return apiClient<ApiResponse<PaymentVerifyResult>>(
      `/payments/verify/${encodeURIComponent(sessionId)}`,
    );
  },
};
