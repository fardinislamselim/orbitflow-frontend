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
  refreshToken?: string;
  organizationId?: string | null;
  organization?: {
    id: string;
    name: string;
    slug: string;
  };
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

export interface VerifyEmailResponse {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  setupToken: string;
}

export interface SetPasswordPayload {
  email: string;
  setupToken: string;
  password: string;
  confirmPassword: string;
}

export interface ForgotPasswordPayload {
  email: string;
}

export interface VerifyResetOtpPayload {
  email: string;
  otp: string;
}

export interface VerifyResetOtpResponse {
  email: string;
  verified: boolean;
  resetToken: string;
}

export interface ResetPasswordPayload {
  email: string;
  resetToken: string;
  password: string;
  confirmPassword: string;
}

export interface AcceptInvitationPayload {
  token: string;
  name?: string;
  password?: string;
}

export interface InvitationVerificationResponse {
  id: string;
  organizationId: string;
  workspaceId?: string | null;
  email: string;
  role: string;
  invitationType: string;
  status: string;
  expiresAt: string;
  organization: {
    id: string;
    name: string;
    slug: string;
  };
  workspace?: {
    id: string;
    name: string;
    type: string;
  } | null;
  inviter?: {
    id: string;
    name: string;
    email: string;
  };
  organizationName?: string;
  inviterName?: string | null;
  userExists?: boolean;
  accountExists: boolean;
}

export interface UpdatePasswordPayload {
  oldPassword: string;
  newPassword: string;
  confirmPassword: string;
}
