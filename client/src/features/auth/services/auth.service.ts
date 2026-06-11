import { env } from "@/constants/env";
import { apiClient } from "@/lib/api-client";
import type {
  AuthResponse,
  AuthUser,
  FacebookSignInResponse,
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

function buildSocialRedirectUrl(
  provider: "google" | "facebook",
  organizationName?: string,
): string {
  const params = new URLSearchParams({
    callbackURL: `${env.appUrl}/auth/callback`,
  });

  if (organizationName) {
    params.set("organizationName", organizationName);
  }

  return `${env.apiUrl}${AUTH_BASE}/${provider}/redirect?${params.toString()}`;
}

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

  facebookSignIn: (organizationName?: string) =>
    apiClient<FacebookSignInResponse>(`${AUTH_BASE}/facebook`, {
      method: "POST",
      data: {
        callbackURL: `${env.appUrl}/auth/callback`,
        ...(organizationName ? { organizationName } : {}),
      },
    }),

  getFacebookSignInRedirectUrl: (organizationName?: string) =>
    buildSocialRedirectUrl("facebook", organizationName),

  getGoogleSignInRedirectUrl: (organizationName?: string) =>
    buildSocialRedirectUrl("google", organizationName),

  completeSocialLogin: (organizationName?: string) =>
    apiClient<AuthResponse>(`${AUTH_BASE}/social/complete`, {
      method: "POST",
      data: organizationName ? { organizationName } : {},
    }),
};
