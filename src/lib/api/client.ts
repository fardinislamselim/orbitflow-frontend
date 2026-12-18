import type { FetchOptions, FetchResponse } from "ofetch";
import { FetchError, ofetch } from "ofetch";
import type { ApiErrorPayload, ApiResponse } from "@/types/api";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api/v1";

const ACCESS_TOKEN_KEY = "orbitflow_access_token";
const ORG_ID_KEY = "orbitflow_organization_id";

interface AuthContextHandlers {
  getAccessToken: () => string | null;
  setAccessToken: (token: string | null) => void;
  getOrganizationId: () => string | null;
  onUnauthorized?: () => void;
}

const defaultHandlers: AuthContextHandlers = {
  getAccessToken: () => {
    if (typeof window === "undefined") return null;
    return window.localStorage.getItem(ACCESS_TOKEN_KEY);
  },
  setAccessToken: (token) => {
    if (typeof window === "undefined") return;
    if (token) {
      window.localStorage.setItem(ACCESS_TOKEN_KEY, token);
    } else {
      window.localStorage.removeItem(ACCESS_TOKEN_KEY);
    }
  },
  getOrganizationId: () => {
    if (typeof window === "undefined") return null;
    return window.localStorage.getItem(ORG_ID_KEY);
  },
};

let authHandlers: AuthContextHandlers = defaultHandlers;
let refreshPromise: Promise<string | null> | null = null;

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

export function parseApiError(error: unknown): ApiClientError {
  if (error instanceof ApiClientError) {
    return error;
  }

  if (error instanceof FetchError) {
    const status = error.statusCode ?? 500;
    const data = error.data as ApiErrorPayload | undefined;
    const message = data?.message ?? error.message ?? "Request failed";
    return new ApiClientError(message, status, data);
  }

  if (error instanceof Error) {
    return new ApiClientError(error.message, 500);
  }

  return new ApiClientError("An unexpected error occurred", 500);
}

const COOKIE_REFRESH_SENTINEL = "__cookie_refreshed__";

async function refreshAccessToken(): Promise<string | null> {
  if (refreshPromise) {
    return refreshPromise;
  }

  refreshPromise = ofetch<ApiResponse<{ accessToken?: string }>>(
    "/auth/refresh-token",
    {
      baseURL: API_BASE_URL,
      method: "POST",
      credentials: "include",
    },
  )
    .then((res) => {
      const nextToken = res.data?.accessToken ?? null;
      authHandlers.setAccessToken(nextToken);
      return nextToken ?? (res.success ? COOKIE_REFRESH_SENTINEL : null);
    })
    .catch(() => {
      authHandlers.setAccessToken(null);
      authHandlers.onUnauthorized?.();
      return null;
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
    const token = authHandlers.getAccessToken();
    const orgId = authHandlers.getOrganizationId();

    if (token && !headers.has("Authorization")) {
      headers.set("Authorization", `Bearer ${token}`);
    }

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
    const isUnauthorized =
      error instanceof FetchError &&
      (error as FetchError & { response?: FetchResponse<unknown> }).response
        ?.status === 401;

    const isRefreshRequest = request.includes("/auth/refresh-token");

    if (isUnauthorized && !isRefreshRequest) {
      const refreshedToken = await refreshAccessToken();
      if (refreshedToken) {
        const retryHeaders = new Headers(options?.headers);
        if (refreshedToken !== COOKIE_REFRESH_SENTINEL) {
          retryHeaders.set("Authorization", `Bearer ${refreshedToken}`);
        }
        return rawClient<T>(request, {
          ...options,
          headers: retryHeaders,
        });
      }
    }

    throw parseApiError(error);
  }
}
