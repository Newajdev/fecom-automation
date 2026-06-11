"use client";

import { createContext, useContext, useMemo, useSyncExternalStore } from "react";
import type { AuthUser } from "../types/auth.types";
import { useAuthUser, useLogout } from "../hooks/use-auth";
import { authStorage } from "../utils/auth-storage";

type AuthContextValue = {
  user: AuthUser | undefined;
  isAuthenticated: boolean;
  isLoading: boolean;
  isError: boolean;
  logout: () => void;
  isLoggingOut: boolean;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const hasSession = useSyncExternalStore(
    () => () => undefined,
    () => authStorage.hasSession(),
    () => false,
  );
  const { data: user, isLoading, isError } = useAuthUser();
  const logoutMutation = useLogout();

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: Boolean(user) && hasSession,
      isLoading: hasSession ? isLoading : false,
      isError,
      logout: () => logoutMutation.mutate(),
      isLoggingOut: logoutMutation.isPending,
    }),
    [user, hasSession, isLoading, isError, logoutMutation],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }

  return context;
}
