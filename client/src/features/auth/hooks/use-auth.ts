"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter, useSearchParams } from "next/navigation";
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
  const hasSession =
    typeof window !== "undefined" && authStorage.hasSession();

  return useQuery({
    queryKey: AUTH_QUERY_KEY,
    queryFn: authService.getMe,
    enabled: hasSession,
    initialData: () => authStorage.getUser() ?? undefined,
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
  });
}

export function useVerifyEmail() {
  return useMutation({
    mutationFn: (token: string) => authService.verifyEmail(token),
  });
}

export function useResendVerification() {
  return useMutation({
    mutationFn: (input: ResendVerificationInput) =>
      authService.resendVerification(input),
  });
}

export function useGoogleSignIn() {
  return useMutation({
    mutationFn: (organizationName?: string) =>
      Promise.resolve(authService.getGoogleSignInRedirectUrl(organizationName)),
    onSuccess: (url) => {
      window.location.assign(url);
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
  });
}

export function getAuthErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    return error.message;
  }

  return "Something went wrong. Please try again.";
}
