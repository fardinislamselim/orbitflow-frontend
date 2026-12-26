"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query/query-keys";
import type { ApiResponse } from "@/types/api";
import { authApi, clearAuthSession, persistAuthSession } from "../api/auth.api";
import type {
  AcceptInvitationPayload,
  AuthSessionResponse,
  AuthUser,
  ForgotPasswordPayload,
  GoogleLoginPayload,
  LoginPayload,
  RegisterPayload,
  RegisterResponse,
  ResetPasswordPayload,
  SetPasswordPayload,
  UpdatePasswordPayload,
  VerifyEmailPayload,
  VerifyResetOtpPayload,
} from "../types/auth.types";

function syncSessionFromResponse(
  queryClient: ReturnType<typeof useQueryClient>,
  res: ApiResponse<
    AuthSessionResponse | RegisterResponse | AuthUser | null | undefined
  >,
): void {
  const payload = res?.data;
  if (!payload) return;

  const isDirectUser =
    "id" in payload && "email" in payload && !("user" in payload);
  const user = isDirectUser
    ? (payload as AuthUser)
    : "user" in payload
      ? payload.user
      : undefined;

  const orgId =
    "organizationId" in payload
      ? (payload.organizationId ?? user?.organizationId)
      : "organization" in payload && payload.organization
        ? payload.organization.id
        : user?.organizationId;

  if (orgId) {
    persistAuthSession(orgId);
  } else {
    clearAuthSession();
  }

  if (user) {
    queryClient.setQueryData(queryKeys.auth.me(), {
      ...res,
      data: user,
    });
  }
}

export function useMe(enabled = true) {
  return useQuery({
    queryKey: queryKeys.auth.me(),
    queryFn: () => authApi.getMe(),
    select: (res) => res?.data ?? null,
    enabled,
    retry: false,
  });
}

export function useLoginMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: LoginPayload) => authApi.login(payload),
    onSuccess: (res) => {
      syncSessionFromResponse(queryClient, res);
    },
  });
}

export function useGoogleLoginMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: GoogleLoginPayload) => authApi.googleLogin(payload),
    onSuccess: (res) => {
      syncSessionFromResponse(queryClient, res);
    },
  });
}

export function useRegisterMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: RegisterPayload) => authApi.register(payload),
    onSuccess: (res) => {
      syncSessionFromResponse(queryClient, res);
    },
  });
}

export function useVerifyEmailMutation() {
  return useMutation({
    mutationFn: (payload: VerifyEmailPayload) => authApi.verifyEmail(payload),
  });
}

export function useSetPasswordMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: SetPasswordPayload) => authApi.setPassword(payload),
    onSuccess: (res) => {
      syncSessionFromResponse(queryClient, res);
    },
  });
}

export function useForgotPasswordMutation() {
  return useMutation({
    mutationFn: (payload: ForgotPasswordPayload) =>
      authApi.forgotPassword(payload),
  });
}

export function useVerifyResetOtpMutation() {
  return useMutation({
    mutationFn: (payload: VerifyResetOtpPayload) =>
      authApi.verifyResetOtp(payload),
  });
}

export function useResetPasswordMutation() {
  return useMutation({
    mutationFn: (payload: ResetPasswordPayload) =>
      authApi.resetPassword(payload),
  });
}

export function useVerifyInvitationQuery(token?: string) {
  return useQuery({
    queryKey: ["invitations", "verify", token ?? ""] as const,
    queryFn: () => authApi.verifyInvitation(token ?? ""),
    select: (res) => res?.data ?? null,
    enabled: Boolean(token && token.trim().length > 0),
    retry: false,
  });
}

export function useAcceptInvitationMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: AcceptInvitationPayload) =>
      authApi.acceptInvitation(payload),
    onSuccess: (res) => {
      syncSessionFromResponse(queryClient, res);
    },
  });
}

export function useUpdateMeMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: FormData | { name: string }) =>
      authApi.updateMe(payload),
    onSuccess: (res) => {
      if (res?.data) {
        queryClient.setQueryData(queryKeys.auth.me(), res);
      }
      void queryClient.invalidateQueries({ queryKey: queryKeys.auth.me() });
    },
  });
}

export function useUpdatePasswordMutation() {
  return useMutation({
    mutationFn: (payload: UpdatePasswordPayload) =>
      authApi.updatePassword(payload),
  });
}

export function useLogoutMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => authApi.logout(),
    onSettled: () => {
      clearAuthSession();
      queryClient.clear();
    },
  });
}
