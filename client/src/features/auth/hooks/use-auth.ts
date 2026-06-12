"use client";

import { useSyncExternalStore } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { routes } from "@/constants/routes";
import { ApiError } from "@/lib/api-client";
import { authService } from "../services/auth.service";
import type { AuthResponse, RegisterResponse } from "../types/auth.types";
import { authStorage } from "../utils/auth-storage";
import type {
  ForgotPasswordInput,
  LoginInput,
  RegisterInput,
  ResendVerificationInput,
  ResetPasswordInput,
} from "../schemas/auth.schemas";

export const AUTH_QUERY_KEY = ["auth", "me"] as const;

function isAuthResponse(data: RegisterResponse): data is AuthResponse {
  return "user" in data && !("message" in data);
}

function persistAuth(data: AuthResponse, rememberMe = true) {
  authStorage.setSession(data.user, rememberMe);
}

export function useAuthUser() {
  const hasSession = useSyncExternalStore(
    authStorage.subscribe,
    () => authStorage.hasSession(),
    () => false,
  );

  return useQuery({
    queryKey: AUTH_QUERY_KEY,
    queryFn: authService.getMe,
    enabled: hasSession,
    initialData: () =>
      hasSession ? (authStorage.getUser() ?? undefined) : undefined,
    retry: false,
  });
}

export function useLogin() {
  const queryClient = useQueryClient();
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl");

  return useMutation({
    mutationFn: (input: LoginInput) => authService.login(input),
    onSuccess: (data, variables) => {
      persistAuth(data, variables.rememberMe ?? true);
      queryClient.setQueryData(AUTH_QUERY_KEY, data.user);
      const redirectTo =
        callbackUrl?.startsWith("/dashboard") ? callbackUrl : routes.dashboard;
      router.push(redirectTo);
    },
    onError: (error) => {
      showAuthErrorToast(error, AUTH_ERROR_OVERRIDES.login);
    },
  });
}

export function useRegister() {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: (input: RegisterInput) => authService.register(input),
    onSuccess: (data) => {
      if (isAuthResponse(data)) {
        persistAuth(data, true);
        queryClient.setQueryData(AUTH_QUERY_KEY, data.user);
        router.push(routes.dashboard);
        return;
      }

      const email = "user" in data && data.user ? data.user.email : undefined;
      const params = email ? `?email=${encodeURIComponent(email)}` : "";
      router.push(`${routes.verifyEmailSent}${params}`);
    },
    onError: (error) => {
      showAuthErrorToast(error, AUTH_ERROR_OVERRIDES.register);
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: authService.logout,
    onSettled: () => {
      authStorage.clear();
      queryClient.removeQueries({ queryKey: AUTH_QUERY_KEY });
      router.push(routes.login);
    },
  });
}

export function useForgotPassword() {
  return useMutation({
    mutationFn: (input: ForgotPasswordInput) =>
      authService.forgotPassword(input),
    onError: showAuthErrorToast,
  });
}

export function useResetPassword() {
  const router = useRouter();

  return useMutation({
    mutationFn: (input: ResetPasswordInput) =>
      authService.resetPassword(input),
    onSuccess: () => {
      router.push(routes.login);
    },
    onError: (error) => {
      showAuthErrorToast(error, AUTH_ERROR_OVERRIDES.resetPassword);
    },
  });
}

export function useVerifyEmail() {
  return useMutation({
    mutationFn: (token: string) => authService.verifyEmail(token),
    onError: (error) => {
      showAuthErrorToast(error, AUTH_ERROR_OVERRIDES.verifyEmail);
    },
  });
}

export function useResendVerification() {
  return useMutation({
    mutationFn: (input: ResendVerificationInput) =>
      authService.resendVerification(input),
    onError: showAuthErrorToast,
  });
}

export function useGoogleSignIn() {
  return useMutation({
    mutationFn: (organizationName?: string) =>
      Promise.resolve(authService.getGoogleSignInRedirectUrl(organizationName)),
    onSuccess: (url) => {
      window.location.assign(url);
    },
    onError: () => {
      toast.error("We couldn't start Google sign-in. Please try again.");
    },
  });
}

export function useFacebookSignIn() {
  return useMutation({
    mutationFn: (organizationName?: string) =>
      Promise.resolve(authService.getFacebookSignInRedirectUrl(organizationName)),
    onSuccess: (url) => {
      window.location.assign(url);
    },
    onError: () => {
      toast.error("We couldn't start Facebook sign-in. Please try again.");
    },
  });
}

export function useCompleteSocialLogin() {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: (organizationName?: string) =>
      authService.completeSocialLogin(organizationName),
    onSuccess: (data) => {
      persistAuth(data, true);
      queryClient.setQueryData(AUTH_QUERY_KEY, data.user);
      router.push(routes.dashboard);
    },
    onError: (error) => {
      showAuthErrorToast(error, AUTH_ERROR_OVERRIDES.socialLogin);
    },
  });
}

const DEFAULT_ERROR_MESSAGE = "Something went wrong. Please try again.";

/**
 * Server messages that are too technical or vague to show to users as-is.
 * When one of these comes back, we replace it with a status-based message.
 */
const GENERIC_SERVER_MESSAGES = new Set([
  "unauthorized",
  "forbidden",
  "validation failed",
  "bad request",
  "internal server error",
  "an unexpected error occurred",
  "session token missing",
  "refresh token is required",
  "invalid or expired refresh token",
  "social authentication session not found",
]);

function getStatusFallbackMessage(status: number): string {
  if (status === 0) {
    return "Unable to reach the server. Please check your internet connection and try again.";
  }

  switch (status) {
    case 400:
      return "Please double-check the information you entered and try again.";
    case 401:
      return "We couldn't verify your credentials. Please sign in again.";
    case 403:
      return "You don't have permission to do that.";
    case 404:
      return "We couldn't find what you were looking for.";
    case 409:
      return "This conflicts with an existing account. Please try a different one.";
    case 429:
      return "Too many attempts. Please wait a moment and try again.";
    case 503:
      return "This service is temporarily unavailable. Please try again later.";
    default:
      if (status >= 500) {
        return "Something went wrong on our end. Please try again in a moment.";
      }
      return DEFAULT_ERROR_MESSAGE;
  }
}

type AuthErrorOverrides = Record<number, string>;

export function getAuthErrorMessage(
  error: unknown,
  overrides?: AuthErrorOverrides,
): string {
  if (!(error instanceof ApiError)) {
    return DEFAULT_ERROR_MESSAGE;
  }

  const override = overrides?.[error.status];
  if (override) {
    return override;
  }

  const message = error.message.trim();
  if (message && !GENERIC_SERVER_MESSAGES.has(message.toLowerCase())) {
    return message;
  }

  return getStatusFallbackMessage(error.status);
}

export const AUTH_ERROR_OVERRIDES = {
  login: {
    401: "Incorrect email or password. Please try again.",
  },
  register: {
    409: "An account with this email already exists. Try signing in instead.",
  },
  resetPassword: {
    400: "This password reset link is invalid or has expired. Please request a new one.",
    401: "This password reset link is invalid or has expired. Please request a new one.",
  },
  verifyEmail: {
    400: "This verification link is invalid or has expired. Please request a new one.",
    401: "This verification link is invalid or has expired. Please request a new one.",
  },
  socialLogin: {
    401: "We couldn't complete the sign-in with your social account. Please try again.",
  },
} satisfies Record<string, AuthErrorOverrides>;

function showAuthErrorToast(error: unknown, overrides?: AuthErrorOverrides) {
  toast.error(getAuthErrorMessage(error, overrides));
}
