import { apiClient } from "@/lib/api/client";
import type { ApiResponse } from "@/types/api";
import type {
  AcceptInvitationPayload,
  AuthSessionResponse,
  AuthUser,
  ForgotPasswordPayload,
  GoogleLoginPayload,
  InvitationVerificationResponse,
  LoginPayload,
  RegisterPayload,
  RegisterResponse,
  ResetPasswordPayload,
  UpdatePasswordPayload,
  VerifyEmailPayload,
  VerifyResetOtpPayload,
} from "../types/auth.types";

const ORG_ID_KEY = "orbitflow_organization_id";
const RESET_EMAIL_KEY = "orbitflow_reset_password_email";

export function persistAuthSession(organizationId?: string | null): void {
  if (typeof window === "undefined") return;

  if (organizationId) {
    window.localStorage.setItem(ORG_ID_KEY, organizationId);
  }
}

export function clearAuthSession(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(ORG_ID_KEY);
}

export function persistResetPasswordEmail(email: string): void {
  if (typeof window === "undefined") return;
  window.sessionStorage.setItem(RESET_EMAIL_KEY, email);
}

export function getResetPasswordEmail(): string | undefined {
  if (typeof window === "undefined") return undefined;
  return window.sessionStorage.getItem(RESET_EMAIL_KEY) ?? undefined;
}

export function clearResetPasswordEmail(): void {
  if (typeof window === "undefined") return;
  window.sessionStorage.removeItem(RESET_EMAIL_KEY);
}

export const authApi = {
  async login(
    payload: LoginPayload,
  ): Promise<ApiResponse<AuthSessionResponse | AuthUser>> {
    return apiClient<ApiResponse<AuthSessionResponse | AuthUser>>(
      "/auth/login",
      {
        method: "POST",
        body: payload,
      },
    );
  },

  async googleLogin(
    payload: GoogleLoginPayload,
  ): Promise<ApiResponse<AuthSessionResponse | AuthUser>> {
    return apiClient<ApiResponse<AuthSessionResponse | AuthUser>>(
      "/auth/google",
      {
        method: "POST",
        body: payload,
      },
    );
  },

  async register(
    payload: RegisterPayload,
  ): Promise<ApiResponse<RegisterResponse | null>> {
    return apiClient<ApiResponse<RegisterResponse | null>>("/auth/register", {
      method: "POST",
      body: payload,
    });
  },

  async verifyEmail(
    payload: VerifyEmailPayload,
  ): Promise<ApiResponse<AuthSessionResponse>> {
    return apiClient<ApiResponse<AuthSessionResponse>>("/auth/verify-email", {
      method: "POST",
      body: payload,
    });
  },

  async forgotPassword(
    payload: ForgotPasswordPayload,
  ): Promise<ApiResponse<null>> {
    return apiClient<ApiResponse<null>>("/auth/forgot-password", {
      method: "POST",
      body: payload,
    });
  },

  async verifyResetOtp(
    payload: VerifyResetOtpPayload,
  ): Promise<ApiResponse<null>> {
    return apiClient<ApiResponse<null>>("/auth/verify-reset-otp", {
      method: "POST",
      body: payload,
    });
  },

  async resetPassword(
    payload: ResetPasswordPayload,
  ): Promise<ApiResponse<null>> {
    return apiClient<ApiResponse<null>>("/auth/reset-password", {
      method: "PATCH",
      body: payload,
    });
  },

  async verifyInvitation(
    token: string,
  ): Promise<ApiResponse<InvitationVerificationResponse>> {
    return apiClient<ApiResponse<InvitationVerificationResponse>>(
      `/invitations/verify/${encodeURIComponent(token)}`,
    );
  },

  async acceptInvitation(
    payload: AcceptInvitationPayload,
  ): Promise<ApiResponse<AuthSessionResponse>> {
    return apiClient<ApiResponse<AuthSessionResponse>>(
      "/invitations/accept",
      {
        method: "POST",
        body: payload,
      },
    );
  },

  async logout(): Promise<ApiResponse<null>> {
    return apiClient<ApiResponse<null>>("/auth/logout", {
      method: "POST",
    });
  },

  async getMe(): Promise<ApiResponse<AuthUser>> {
    return apiClient<ApiResponse<AuthUser>>("/auth/me");
  },

  async updateMe(
    payload: FormData | { name: string },
  ): Promise<ApiResponse<AuthUser>> {
    return apiClient<ApiResponse<AuthUser>>("/auth/me", {
      method: "PATCH",
      body: payload,
    });
  },

  async updatePassword(
    payload: UpdatePasswordPayload,
  ): Promise<ApiResponse<null>> {
    return apiClient<ApiResponse<null>>("/auth/update-password", {
      method: "PATCH",
      body: payload,
    });
  },
};
