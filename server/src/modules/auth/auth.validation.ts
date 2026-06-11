import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(255),
  password: z.string().min(8).max(128),
  organizationName: z.string().trim().min(2).max(100),
  phone: z.string().trim().max(20).optional(),
});

export const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1).max(128),
  rememberMe: z.boolean().optional().default(true),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email(),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1),
  newPassword: z.string().min(8).max(128),
});

export const verifyEmailSchema = z.object({
  token: z.string().min(1),
});

export const resendVerificationSchema = z.object({
  email: z.string().trim().email(),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1).max(128),
  newPassword: z.string().min(8).max(128),
  revokeOtherSessions: z.boolean().optional().default(true),
});

export const refreshTokenSchema = z.object({
  refreshToken: z.string().min(1),
});

export const socialSignInSchema = z.object({
  callbackURL: z.string().url().optional(),
  organizationName: z.string().trim().min(2).max(100).optional(),
});

export const socialSignInRedirectSchema = z.object({
  callbackURL: z.string().url().optional(),
  organizationName: z.string().trim().min(2).max(100).optional(),
});

export const googleSignInSchema = socialSignInSchema;
export const facebookSignInSchema = socialSignInSchema;

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
export type VerifyEmailInput = z.infer<typeof verifyEmailSchema>;
export type ResendVerificationInput = z.infer<typeof resendVerificationSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
export type RefreshTokenInput = z.infer<typeof refreshTokenSchema>;
export type GoogleSignInInput = z.infer<typeof googleSignInSchema>;
export type FacebookSignInInput = z.infer<typeof facebookSignInSchema>;
