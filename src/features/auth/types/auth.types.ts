import type { UserRole } from "@/types/api";

export interface AuthUser {
  id: string;
  name?: string;
  fullName?: string;
  email: string;
  avatar?: string | null;
  avatarUrl?: string | null;
  emailVerified?: boolean;
  isEmailVerified?: boolean;
  role?: UserRole | string;
  organizationId?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface AuthSessionResponse {
  user?: AuthUser;
  accessToken?: string;
  organizationId?: string | null;
}

export interface LoginPayload {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface GoogleLoginPayload {
  idToken?: string;
  accessToken?: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
}

export interface RegisterResponse {
  user?: AuthUser;
  requiresEmailVerification?: boolean;
  accessToken?: string;
}

export interface VerifyEmailPayload {
  email: string;
  otp: string;
}

export interface ForgotPasswordPayload {
  email: string;
}

export interface VerifyResetOtpPayload {
  email: string;
  otp: string;
}

export interface ResetPasswordPayload {
  email: string;
  password: string;
  confirmPassword: string;
}

export interface AcceptInvitationPayload {
  token: string;
  fullName?: string;
  password?: string;
}
