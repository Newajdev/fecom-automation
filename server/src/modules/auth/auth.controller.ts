import type { Request, Response } from "express";
import { asyncHandler } from "../../common/middleware/async-handler.js";
import { applyAuthHeaders } from "../../infrastructure/auth/auth-response.js";
import { authService } from "./auth.service.js";
import {
  changePasswordSchema,
  forgotPasswordSchema,
  googleSignInSchema,
  loginSchema,
  refreshTokenSchema,
  registerSchema,
  resendVerificationSchema,
  resetPasswordSchema,
  verifyEmailSchema,
} from "./auth.validation.js";

function sendAuthResult(
  res: Response,
  data: unknown,
  statusCode = 200,
  responseHeaders?: Headers,
) {
  if (responseHeaders) {
    applyAuthHeaders(res, responseHeaders);
  }

  res.status(statusCode).json({
    success: true,
    data,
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
  sendAuthResult(res, data, 200, responseHeaders);
});

export const refresh = asyncHandler(async (req: Request, res: Response) => {
  const input = refreshTokenSchema.parse(req.body);
  const data = await authService.refresh(input, req.headers);
  sendAuthResult(res, data);
});

export const logout = asyncHandler(async (req: Request, res: Response) => {
  await authService.logout(req.headers);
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
  const data = await authService.googleSignIn(input, req.headers);
  res.status(200).json({ success: true, data });
});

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
