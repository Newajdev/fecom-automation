export const AUTH_ROUTES = {
  REGISTER: "/register",
  LOGIN: "/login",
  REFRESH: "/refresh",
  LOGOUT: "/logout",
  ME: "/me",
  FORGOT_PASSWORD: "/forgot-password",
  RESET_PASSWORD: "/reset-password",
  VERIFY_EMAIL: "/verify-email",
  RESEND_VERIFICATION: "/resend-verification",
  CHANGE_PASSWORD: "/change-password",
  GOOGLE: "/google",
  FACEBOOK: "/facebook",
  SOCIAL_COMPLETE: "/social/complete",
} as const;

export const AUTH_INTERNAL_PREFIX = "/auth/internal";
