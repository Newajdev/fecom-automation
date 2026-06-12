import type { IncomingHttpHeaders } from "node:http";
import { APIError, isAPIError } from "better-auth/api";
import { getSessionCookie } from "better-auth/cookies";
import { fromNodeHeaders } from "better-auth/node";
import { env } from "../../config/env.js";
import {
  AppError,
  ConflictError,
  UnauthorizedError,
} from "../../common/errors/app-error.js";
import { auth } from "../../infrastructure/auth/better-auth.js";
import { parseAuthCookies } from "../../infrastructure/auth/auth-cookies.js";
import { readAuthResponse } from "../../infrastructure/auth/auth-response.js";
import { authRepository } from "./auth.repository.js";
import type {
  AuthServiceResult,
  AuthTokens,
  AuthUserProfile,
  FacebookSignInResult,
  GoogleSignInResult,
} from "./auth.types.js";
import type {
  ChangePasswordInput,
  FacebookSignInInput,
  ForgotPasswordInput,
  GoogleSignInInput,
  LoginInput,
  RefreshTokenInput,
  RegisterInput,
  ResendVerificationInput,
  ResetPasswordInput,
  VerifyEmailInput,
} from "./auth.validation.js";

type AuthSessionUser = {
  id: string;
  email: string;
  name: string;
  emailVerified: boolean;
  image?: string | null;
};

function toRequestHeaders(headers: IncomingHttpHeaders): Headers {
  return fromNodeHeaders(headers);
}

function toBearerHeaders(
  headers: IncomingHttpHeaders,
  refreshToken: string,
): Headers {
  const requestHeaders = toRequestHeaders(headers);
  requestHeaders.set("Authorization", `Bearer ${refreshToken}`);
  return requestHeaders;
}

function toStatusCode(status: APIError["status"]): number {
  if (typeof status === "number") {
    return status;
  }

  const statusMap: Record<string, number> = {
    UNAUTHORIZED: 401,
    FORBIDDEN: 403,
    NOT_FOUND: 404,
    CONFLICT: 409,
    BAD_REQUEST: 400,
    UNPROCESSABLE_ENTITY: 422,
  };

  return statusMap[status] ?? 400;
}

function handleAuthError(error: unknown): never {
  if (isAPIError(error)) {
    const apiError = error as APIError;
    const statusCode = toStatusCode(apiError.status);
    throw new AppError(
      apiError.message,
      statusCode,
      statusCode === 401 ? "UNAUTHORIZED" : "AUTH_ERROR",
    );
  }

  throw error;
}

async function issueTokens(
  headers: Headers,
  responseHeaders?: Headers,
): Promise<AuthTokens> {
  const refreshToken =
    responseHeaders?.get("set-auth-token") ??
    headers.get("set-auth-token") ??
    headers.get("authorization")?.replace(/^Bearer\s+/i, "") ??
    getSessionCookie(headers) ??
    "";

  if (!refreshToken) {
    throw new UnauthorizedError("Session token missing");
  }

  const tokenHeaders = new Headers(headers);
  if (!tokenHeaders.get("authorization")) {
    tokenHeaders.set("Authorization", `Bearer ${refreshToken}`);
  }

  const tokenResult = await auth.api.getToken({
    headers: tokenHeaders,
  });

  return {
    accessToken: tokenResult.token,
    refreshToken,
    accessTokenExpiresIn: env.JWT_ACCESS_EXPIRES_IN,
    refreshTokenExpiresIn: env.JWT_REFRESH_EXPIRES_IN,
  };
}

async function ensureBusinessProfile(
  authUser: AuthSessionUser,
  organizationName?: string,
) {
  const existing = await authRepository.findBusinessUserByAuthUserId(authUser.id);

  if (existing) {
    return existing;
  }

  return authRepository.createOrganizationForAuthUser({
    authUserId: authUser.id,
    name: authUser.name,
    email: authUser.email,
    organizationName:
      organizationName ?? `${authUser.name}'s Organization`.slice(0, 100),
  });
}

async function toAuthUserProfile(
  authUser: AuthSessionUser,
  organizationName?: string,
): Promise<AuthUserProfile> {
  const businessUser = await ensureBusinessProfile(authUser, organizationName);

  return {
    id: businessUser.id,
    authUserId: authUser.id,
    organizationId: businessUser.organizationId,
    role: businessUser.role,
    name: businessUser.name,
    email: businessUser.email,
    emailVerified: authUser.emailVerified,
    image: authUser.image ?? null,
  };
}

async function buildAuthResponse(
  authUser: AuthSessionUser,
  headers: Headers,
  responseHeaders?: Headers,
  organizationName?: string,
): Promise<AuthServiceResult> {
  const [user, tokens] = await Promise.all([
    toAuthUserProfile(authUser, organizationName),
    issueTokens(headers, responseHeaders),
  ]);

  return {
    user,
    tokens,
    responseHeaders,
  };
}

export const authService = {
  async register(input: RegisterInput) {
    const existingUser = await authRepository.findBusinessUserByEmail(
      input.email,
    );

    if (existingUser) {
      throw new ConflictError("An account with this email already exists");
    }

    try {
      const response = await auth.api.signUpEmail({
        body: {
          name: input.name,
          email: input.email,
          password: input.password,
        },
        asResponse: true,
      });

      const payload = await readAuthResponse<{
        user?: AuthSessionUser;
        token?: string;
      }>(response);

      if (!payload.user) {
        return {
          message:
            "Registration successful. Please check your email to verify your account.",
        };
      }

      await ensureBusinessProfile(payload.user, input.organizationName);

      const responseHeaders = new Headers(response.headers);

      if (!responseHeaders.get("set-auth-token") && !payload.token) {
        return {
          message:
            "Registration successful. Please check your email to verify your account.",
          user: await toAuthUserProfile(payload.user),
        };
      }

      const requestHeaders = toRequestHeaders({});
      if (payload.token) {
        requestHeaders.set("Authorization", `Bearer ${payload.token}`);
      }

      return buildAuthResponse(
        payload.user,
        requestHeaders,
        responseHeaders,
        input.organizationName,
      );
    } catch (error) {
      handleAuthError(error);
    }
  },

  async login(input: LoginInput, headers: IncomingHttpHeaders) {
    try {
      const response = await auth.api.signInEmail({
        body: {
          email: input.email,
          password: input.password,
          rememberMe: input.rememberMe,
        },
        headers: toRequestHeaders(headers),
        asResponse: true,
      });

      const payload = await readAuthResponse<{
        user: AuthSessionUser;
        token?: string;
      }>(response);

      const responseHeaders = new Headers(response.headers);
      const requestHeaders = toRequestHeaders(headers);

      if (payload.token) {
        requestHeaders.set("Authorization", `Bearer ${payload.token}`);
      }

      return buildAuthResponse(
        payload.user,
        requestHeaders,
        responseHeaders,
      );
    } catch (error) {
      handleAuthError(error);
    }
  },

  async refresh(input: RefreshTokenInput, headers: IncomingHttpHeaders) {
    try {
      const session = await auth.api.getSession({
        headers: toBearerHeaders(headers, input.refreshToken),
      });

      if (!session?.user) {
        throw new UnauthorizedError("Invalid or expired refresh token");
      }

      const tokens = await issueTokens(
        toBearerHeaders(headers, input.refreshToken),
      );

      return {
        user: await toAuthUserProfile(session.user),
        tokens,
      };
    } catch (error) {
      handleAuthError(error);
    }
  },

  async logout(headers: IncomingHttpHeaders): Promise<Headers | undefined> {
    const cookies = parseAuthCookies(headers.cookie);
    const requestHeaders = cookies.refreshToken
      ? toBearerHeaders(headers, cookies.refreshToken)
      : toRequestHeaders(headers);

    try {
      const response = await auth.api.signOut({
        headers: requestHeaders,
        asResponse: true,
      });

      return new Headers(response.headers);
    } catch (error) {
      if (isAPIError(error) && toStatusCode(error.status) === 401) {
        return undefined;
      }

      handleAuthError(error);
    }
  },

  async getMe(headers: IncomingHttpHeaders) {
    try {
      const session = await auth.api.getSession({
        headers: toRequestHeaders(headers),
      });

      if (!session?.user) {
        throw new UnauthorizedError();
      }

      return toAuthUserProfile(session.user);
    } catch (error) {
      handleAuthError(error);
    }
  },

  async forgotPassword(input: ForgotPasswordInput) {
    try {
      await auth.api.requestPasswordReset({
        body: {
          email: input.email,
          redirectTo: `${env.CORS_ORIGIN}/reset-password`,
        },
      });

      return {
        message:
          "If an account exists for this email, a password reset link has been sent.",
      };
    } catch (error) {
      handleAuthError(error);
    }
  },

  async resetPassword(input: ResetPasswordInput) {
    try {
      await auth.api.resetPassword({
        body: {
          token: input.token,
          newPassword: input.newPassword,
        },
      });

      return {
        message: "Password reset successful. You can now sign in.",
      };
    } catch (error) {
      handleAuthError(error);
    }
  },

  async verifyEmail(input: VerifyEmailInput) {
    try {
      await auth.api.verifyEmail({
        query: {
          token: input.token,
        },
      });

      return {
        message: "Email verified successfully.",
      };
    } catch (error) {
      handleAuthError(error);
    }
  },

  async resendVerification(input: ResendVerificationInput) {
    try {
      await auth.api.sendVerificationEmail({
        body: {
          email: input.email,
          callbackURL: env.CORS_ORIGIN,
        },
      });

      return {
        message:
          "If an account exists for this email, a verification link has been sent.",
      };
    } catch (error) {
      handleAuthError(error);
    }
  },

  async changePassword(
    input: ChangePasswordInput,
    headers: IncomingHttpHeaders,
  ) {
    try {
      await auth.api.changePassword({
        body: {
          currentPassword: input.currentPassword,
          newPassword: input.newPassword,
          revokeOtherSessions: input.revokeOtherSessions,
        },
        headers: toRequestHeaders(headers),
      });

      return {
        message: "Password changed successfully.",
      };
    } catch (error) {
      handleAuthError(error);
    }
  },

  async signInWithSocialProvider(
    provider: "google" | "facebook",
    input: GoogleSignInInput | FacebookSignInInput,
    headers: IncomingHttpHeaders,
  ): Promise<GoogleSignInResult | FacebookSignInResult> {
    const providerConfig = {
      google: {
        clientId: env.GOOGLE_CLIENT_ID,
        clientSecret: env.GOOGLE_CLIENT_SECRET,
        label: "Google",
      },
      facebook: {
        clientId: env.FACEBOOK_APP_ID,
        clientSecret: env.FACEBOOK_APP_SECRET,
        label: "Facebook",
      },
    }[provider];

    if (!providerConfig.clientId || !providerConfig.clientSecret) {
      throw new AppError(
        `${providerConfig.label} sign-in is not configured`,
        503,
        "SERVICE_UNAVAILABLE",
      );
    }

    try {
      const response = await auth.api.signInSocial({
        body: {
          provider,
          callbackURL: input.callbackURL ?? `${env.CORS_ORIGIN}/auth/callback`,
          disableRedirect: true,
          additionalData: input.organizationName
            ? { organizationName: input.organizationName }
            : undefined,
        },
        headers: toRequestHeaders(headers),
        asResponse: true,
      });

      const result = await readAuthResponse<{
        url?: string;
        redirect?: boolean;
      }>(response);

      if (!result.url) {
        throw new AppError(
          `Failed to initiate ${providerConfig.label} sign-in`,
          500,
          "AUTH_ERROR",
          false,
        );
      }

      return {
        url: result.url,
        redirect: true,
        responseHeaders: new Headers(response.headers),
      };
    } catch (error) {
      handleAuthError(error);
    }
  },

  async googleSignIn(
    input: GoogleSignInInput,
    headers: IncomingHttpHeaders,
  ): Promise<GoogleSignInResult> {
    return this.signInWithSocialProvider("google", input, headers);
  },

  async facebookSignIn(
    input: FacebookSignInInput,
    headers: IncomingHttpHeaders,
  ): Promise<FacebookSignInResult> {
    return this.signInWithSocialProvider("facebook", input, headers);
  },

  async completeSocialLogin(
    headers: IncomingHttpHeaders,
    organizationName?: string,
  ) {
    try {
      const session = await auth.api.getSession({
        headers: toRequestHeaders(headers),
      });

      if (!session?.user) {
        throw new UnauthorizedError("Social authentication session not found");
      }

      return buildAuthResponse(
        session.user,
        toRequestHeaders(headers),
        undefined,
        organizationName,
      );
    } catch (error) {
      handleAuthError(error);
    }
  },
};
