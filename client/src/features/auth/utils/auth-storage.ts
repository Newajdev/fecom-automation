import type { AuthUser } from "../types/auth.types";

const REMEMBER_ME_KEY = "fcommerce_remember_me";
const USER_KEY = "fcommerce_user";

const listeners = new Set<() => void>();

function emitChange(): void {
  for (const listener of listeners) {
    listener();
  }
}

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

function getStorage(rememberMe: boolean): Storage | null {
  if (!isBrowser()) {
    return null;
  }

  return rememberMe ? localStorage : sessionStorage;
}

function readValue(key: string): string | null {
  if (!isBrowser()) {
    return null;
  }

  return localStorage.getItem(key) ?? sessionStorage.getItem(key);
}

export const authStorage = {
  subscribe(listener: () => void): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },

  getRememberMe(): boolean {
    if (!isBrowser()) {
      return true;
    }

    return localStorage.getItem(REMEMBER_ME_KEY) === "true";
  },

  getUser(): AuthUser | null {
    const raw = readValue(USER_KEY);
    if (!raw) {
      return null;
    }

    try {
      return JSON.parse(raw) as AuthUser;
    } catch {
      return null;
    }
  },

  setSession(user: AuthUser, rememberMe = true): void {
    if (!isBrowser()) {
      return;
    }

    this.clear();
    const storage = getStorage(rememberMe);
    if (!storage) {
      return;
    }

    storage.setItem(USER_KEY, JSON.stringify(user));

    if (rememberMe) {
      localStorage.setItem(REMEMBER_ME_KEY, "true");
    } else {
      localStorage.removeItem(REMEMBER_ME_KEY);
    }

    emitChange();
  },

  setUser(user: AuthUser): void {
    if (!isBrowser()) {
      return;
    }

    const rememberMe = this.getRememberMe();
    const storage = getStorage(rememberMe);
    storage?.setItem(USER_KEY, JSON.stringify(user));
    emitChange();
  },

  clear(): void {
    if (!isBrowser()) {
      return;
    }

    for (const key of [USER_KEY, REMEMBER_ME_KEY]) {
      localStorage.removeItem(key);
      sessionStorage.removeItem(key);
    }

    emitChange();
  },

  hasSession(): boolean {
    return Boolean(this.getUser());
  },
};
