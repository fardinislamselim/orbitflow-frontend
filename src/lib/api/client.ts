import type { FetchOptions, FetchResponse } from "ofetch";
import { FetchError, ofetch } from "ofetch";
import type { ApiErrorPayload, ApiResponse } from "@/types/api";

// In production (e.g., Vercel), route browser REST calls through the same-origin
// Next.js rewrite (/api/v1/:path* -> BACKEND_API_URL) so HttpOnly auth cookies
// are first-party on the frontend domain and readable by src/proxy.ts.
const API_BASE_URL =
  typeof window !== "undefined" && process.env.NODE_ENV === "production"
    ? "/api/v1"
    : (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api/v1");

const ORG_ID_KEY = "orbitflow_organization_id";

interface AuthContextHandlers {
  getOrganizationId: () => string | null;
  onUnauthorized?: () => void;
}

const PUBLIC_EXACT_PATHS = [
  "/",
  "/pricing",
  "/about",
  "/privacy",
  "/unauthorized",
];

const PUBLIC_OR_AUTH_PREFIXES = [
  "/payment",
  "/login",
  "/register",
  "/verify-email",
  "/set-password",
  "/forgot-password",
  "/verify-reset-otp",
  "/reset-password",
  "/accept-invitation",
];

let refreshPromise: Promise<boolean> | null = null;
let isRedirectingToLogin = false;

const defaultRedirectOnUnauthorized = () => {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(ORG_ID_KEY);
  const { pathname, search } = window.location;
  if (
    PUBLIC_EXACT_PATHS.includes(pathname) ||
    PUBLIC_OR_AUTH_PREFIXES.some((p) => pathname.startsWith(p))
  ) {
    return;
  }
  if (isRedirectingToLogin) {
    return;
  }
  isRedirectingToLogin = true;
  const target = `${pathname}${search}`;
  window.location.assign(
    `/login?sessionExpired=1&redirect=${encodeURIComponent(target)}`,
  );
};

const defaultHandlers: AuthContextHandlers = {
  getOrganizationId: () => {
    if (typeof window === "undefined") return null;
    return window.localStorage.getItem(ORG_ID_KEY);
  },
  onUnauthorized: defaultRedirectOnUnauthorized,
};

let authHandlers: AuthContextHandlers = defaultHandlers;

export function configureApiAuth(handlers: Partial<AuthContextHandlers>): void {
  authHandlers = { ...authHandlers, ...handlers };
}

export class ApiClientError extends Error {
  readonly status: number;
  readonly payload?: ApiErrorPayload;

  constructor(message: string, status: number, payload?: ApiErrorPayload) {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
    this.payload = payload;
  }
}

function extractPayload(raw: unknown): ApiErrorPayload | undefined {
  if (!raw) return undefined;
  if (typeof raw === "string") {
    try {
      return JSON.parse(raw) as ApiErrorPayload;
    } catch {
      return undefined;
    }
  }
  if (typeof raw === "object") {
    return raw as ApiErrorPayload;
  }
  return undefined;
}

function extractMessageFromPayload(payload?: ApiErrorPayload): string | undefined {
  const nested = payload?.error?.message?.trim();
  if (nested) return nested;
  const topLevel = payload?.message?.trim();
  if (topLevel) return topLevel;
  return undefined;
}

export function parseApiError(error: unknown): ApiClientError {
  if (error instanceof ApiClientError) {
    return error;
  }

  if (error instanceof FetchError) {
    const fetchErr = error as FetchError & {
      response?: FetchResponse<unknown> & { _data?: unknown };
    };
    const status = fetchErr.statusCode ?? fetchErr.response?.status ?? 500;
    const data = extractPayload(fetchErr.data);
    const responseData = extractPayload(fetchErr.response?._data);
    const fallbackByStatus =
      status === 404
        ? "The requested resource was not found."
        : status === 410
          ? "This link is no longer valid."
          : status === 409
            ? "This action conflicts with the current state."
            : status === 401
              ? "Authentication required. Please sign in again."
              : status === 403
                ? "You do not have permission to perform this action."
                : "Request failed. Please try again.";
    const message =
      extractMessageFromPayload(data) ??
      extractMessageFromPayload(responseData) ??
      fallbackByStatus;
    return new ApiClientError(message, status, data ?? responseData);
  }

  if (error instanceof Error) {
    return new ApiClientError(error.message, 500);
  }

  return new ApiClientError("An unexpected error occurred", 500);
}

async function refreshSessionCookies(): Promise<boolean> {
  if (refreshPromise) {
    return refreshPromise;
  }

  refreshPromise = ofetch<ApiResponse<unknown>>("/auth/refresh-token", {
    baseURL: API_BASE_URL,
    method: "POST",
    credentials: "include",
  })
    .then((res) => {
      const ok = Boolean(res?.success);
      if (!ok) {
        authHandlers.onUnauthorized?.();
      }
      return ok;
    })
    .catch(() => {
      authHandlers.onUnauthorized?.();
      return false;
    })
    .finally(() => {
      refreshPromise = null;
    });

  return refreshPromise;
}

const rawClient = ofetch.create({
  baseURL: API_BASE_URL,
  credentials: "include",
  onRequest({ options }) {
    const headers = new Headers(options.headers);
    const orgId = authHandlers.getOrganizationId();

    if (orgId && !headers.has("x-organization-id")) {
      headers.set("x-organization-id", orgId);
    }

    options.headers = headers;
  },
});

export async function apiClient<T>(
  request: string,
  options?: FetchOptions<"json">,
): Promise<T> {
  try {
    return await rawClient<T>(request, options);
  } catch (error) {
    const status =
      error instanceof FetchError
        ? (error.statusCode ??
          (error as FetchError & { response?: FetchResponse<unknown> }).response
            ?.status)
        : undefined;
    const isUnauthorized = status === 401;

    const isRefreshRequest = request.includes("/auth/refresh-token");

    if (isUnauthorized && !isRefreshRequest) {
      const refreshed = await refreshSessionCookies();
      if (refreshed) {
        return rawClient<T>(request, options);
      }
    }

    throw parseApiError(error);
  }
}
