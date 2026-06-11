import { env } from "@/constants/env";
import { apiClient } from "@/lib/api-client";
import type {
  AuthResponse,
  AuthUser,
  GoogleSignInResponse,
  MessageResponse,
  RegisterResponse,
} from "../types/auth.types";
import type {
  ForgotPasswordInput,
  LoginInput,
  RegisterInput,
  ResendVerificationInput,
  ResetPasswordInput,
} from "../schemas/auth.schemas";

const AUTH_BASE = "/auth";

export const authService = {
  register: (input: RegisterInput) =>
    apiClient<RegisterResponse>(`${AUTH_BASE}/register`, {
      method: "POST",
      data: input,
    }),

  login: (input: LoginInput) =>
    apiClient<AuthResponse>(`${AUTH_BASE}/login`, {
      method: "POST",
      data: input,
    }),

  logout: () =>
    apiClient<MessageResponse>(`${AUTH_BASE}/logout`, {
      method: "POST",
    }),

  getMe: () => apiClient<AuthUser>(`${AUTH_BASE}/me`),

  refresh: () =>
    apiClient<AuthResponse>(`${AUTH_BASE}/refresh`, {
      method: "POST",
    }),

  forgotPassword: (input: ForgotPasswordInput) =>
    apiClient<MessageResponse>(`${AUTH_BASE}/forgot-password`, {
      method: "POST",
      data: input,
    }),

  resetPassword: (input: ResetPasswordInput) =>
    apiClient<MessageResponse>(`${AUTH_BASE}/reset-password`, {
      method: "POST",
      data: {
        token: input.token,
        newPassword: input.newPassword,
      },
    }),

  verifyEmail: (token: string) =>
    apiClient<MessageResponse>(`${AUTH_BASE}/verify-email`, {
      method: "POST",
      data: { token },
    }),

  resendVerification: (input: ResendVerificationInput) =>
    apiClient<MessageResponse>(`${AUTH_BASE}/resend-verification`, {
      method: "POST",
      data: input,
    }),

  googleSignIn: (organizationName?: string) =>
    apiClient<GoogleSignInResponse>(`${AUTH_BASE}/google`, {
      method: "POST",
      data: {
        callbackURL: `${env.appUrl}/auth/callback`,
        ...(organizationName ? { organizationName } : {}),
      },
    }),

  completeSocialLogin: (organizationName?: string) =>
    apiClient<AuthResponse>(`${AUTH_BASE}/google/complete`, {
      method: "POST",
      data: organizationName ? { organizationName } : {},
    }),
};
