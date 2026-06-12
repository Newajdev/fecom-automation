import type { Request, Response } from "express";
import { asyncHandler } from "../../common/middleware/async-handler.js";
import { UnauthorizedError } from "../../common/errors/app-error.js";
import {
  applyAuthHeaders,
} from "../../infrastructure/auth/auth-response.js";
import {
  clearAuthTokenCookies,
  parseAuthCookies,
  setAuthTokenCookies,
} from "../../infrastructure/auth/auth-cookies.js";
import { authService } from "./auth.service.js";
import type { AuthResponse, AuthServiceResult } from "./auth.types.js";
import {
  changePasswordSchema,
  forgotPasswordSchema,
  facebookSignInSchema,
  googleSignInSchema,
  socialSignInRedirectSchema,
  loginSchema,
  refreshTokenSchema,
  registerSchema,
  resendVerificationSchema,
  resetPasswordSchema,
  verifyEmailSchema,
} from "./auth.validation.js";

function toPublicAuthData(
  data: AuthResponse | AuthServiceResult,
): { user: AuthResponse["user"] } {
  return { user: data.user };
}

function sendAuthResult(
  res: Response,
  data: AuthResponse | AuthServiceResult,
  statusCode = 200,
  responseHeaders?: Headers,
  rememberMe = true,
) {
  if (responseHeaders) {
    applyAuthHeaders(res, responseHeaders);
  }

  if ("tokens" in data && data.tokens) {
    setAuthTokenCookies(res, data.tokens, rememberMe);
  }

  res.status(statusCode).json({
    success: true,
    data: toPublicAuthData(data),
  });
}

export const register = asyncHandler(async (req: Request, res: Response) => {
  const input = registerSchema.parse(req.body);
  const data = await authService.register(input);

  if ("tokens" in data) {
    const { responseHeaders, ...authData } = data;
    sendAuthResult(res, authData, 201, responseHeaders);
    return;
  }

  res.status(201).json({ success: true, data });
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const input = loginSchema.parse(req.body);
  const { responseHeaders, ...data } = await authService.login(
    input,
    req.headers,
  );
  sendAuthResult(res, data, 200, responseHeaders, input.rememberMe);
});

export const refresh = asyncHandler(async (req: Request, res: Response) => {
  const cookies = parseAuthCookies(req.headers.cookie);
  const refreshToken = cookies.refreshToken ?? req.body?.refreshToken;

  if (!refreshToken) {
    throw new UnauthorizedError("Refresh token is required");
  }

  const input = refreshTokenSchema.parse({ refreshToken });
  const data = await authService.refresh(input, req.headers);
  sendAuthResult(res, data);
});

export const logout = asyncHandler(async (req: Request, res: Response) => {
  const responseHeaders = await authService.logout(req.headers);

  if (responseHeaders) {
    applyAuthHeaders(res, responseHeaders);
  }

  clearAuthTokenCookies(res);
  res.status(200).json({
    success: true,
    data: { message: "Logged out successfully." },
  });
});

export const getMe = asyncHandler(async (req: Request, res: Response) => {
  const data = await authService.getMe(req.headers);
  res.status(200).json({ success: true, data });
});

export const forgotPassword = asyncHandler(
  async (req: Request, res: Response) => {
    const input = forgotPasswordSchema.parse(req.body);
    const data = await authService.forgotPassword(input);
    res.status(200).json({ success: true, data });
  },
);

export const resetPassword = asyncHandler(
  async (req: Request, res: Response) => {
    const input = resetPasswordSchema.parse(req.body);
    const data = await authService.resetPassword(input);
    res.status(200).json({ success: true, data });
  },
);

export const verifyEmail = asyncHandler(async (req: Request, res: Response) => {
  const input = verifyEmailSchema.parse(req.body);
  const data = await authService.verifyEmail(input);
  res.status(200).json({ success: true, data });
});

export const resendVerification = asyncHandler(
  async (req: Request, res: Response) => {
    const input = resendVerificationSchema.parse(req.body);
    const data = await authService.resendVerification(input);
    res.status(200).json({ success: true, data });
  },
);

export const changePassword = asyncHandler(
  async (req: Request, res: Response) => {
    const input = changePasswordSchema.parse(req.body);
    const data = await authService.changePassword(input, req.headers);
    res.status(200).json({ success: true, data });
  },
);

export const googleSignIn = asyncHandler(async (req: Request, res: Response) => {
  const input = googleSignInSchema.parse(req.body);
  const { responseHeaders, ...data } = await authService.googleSignIn(
    input,
    req.headers,
  );

  if (responseHeaders) {
    applyAuthHeaders(res, responseHeaders);
  }

  res.status(200).json({ success: true, data });
});

export const facebookSignIn = asyncHandler(
  async (req: Request, res: Response) => {
    const input = facebookSignInSchema.parse(req.body);
    const { responseHeaders, ...data } = await authService.facebookSignIn(
      input,
      req.headers,
    );

    if (responseHeaders) {
      applyAuthHeaders(res, responseHeaders);
    }

    res.status(200).json({ success: true, data });
  },
);

export const facebookSignInRedirect = asyncHandler(
  async (req: Request, res: Response) => {
    const input = socialSignInRedirectSchema.parse(req.query);
    const { responseHeaders, url } = await authService.facebookSignIn(
      input,
      req.headers,
    );

    if (responseHeaders) {
      applyAuthHeaders(res, responseHeaders);
    }

    res.redirect(302, url);
  },
);

export const googleSignInRedirect = asyncHandler(
  async (req: Request, res: Response) => {
    const input = socialSignInRedirectSchema.parse(req.query);
    const { responseHeaders, url } = await authService.googleSignIn(
      input,
      req.headers,
    );

    if (responseHeaders) {
      applyAuthHeaders(res, responseHeaders);
    }

    res.redirect(302, url);
  },
);

export const completeSocialLogin = asyncHandler(
  async (req: Request, res: Response) => {
    const organizationName =
      typeof req.body?.organizationName === "string"
        ? req.body.organizationName
        : undefined;
    const { responseHeaders, ...data } =
      await authService.completeSocialLogin(
        req.headers,
        organizationName,
      );
    sendAuthResult(res, data, 200, responseHeaders);
  },
);
