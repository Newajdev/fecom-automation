import { Router } from "express";
import { authenticate } from "../../common/middleware/authenticate.js";
import { AUTH_ROUTES } from "./auth.constants.js";
import {
  changePassword,
  completeSocialLogin,
  forgotPassword,
  getMe,
  googleSignIn,
  login,
  logout,
  refresh,
  register,
  resendVerification,
  resetPassword,
  verifyEmail,
} from "./auth.controller.js";

const router = Router();

router.post(AUTH_ROUTES.REGISTER, register);
router.post(AUTH_ROUTES.LOGIN, login);
router.post(AUTH_ROUTES.REFRESH, refresh);
router.post(AUTH_ROUTES.LOGOUT, logout);
router.get(AUTH_ROUTES.ME, authenticate, getMe);

router.post(AUTH_ROUTES.FORGOT_PASSWORD, forgotPassword);
router.post(AUTH_ROUTES.RESET_PASSWORD, resetPassword);
router.post(AUTH_ROUTES.VERIFY_EMAIL, verifyEmail);
router.post(AUTH_ROUTES.RESEND_VERIFICATION, resendVerification);
router.post(AUTH_ROUTES.CHANGE_PASSWORD, authenticate, changePassword);

router.post(AUTH_ROUTES.GOOGLE, googleSignIn);
router.post(`${AUTH_ROUTES.GOOGLE}/complete`, completeSocialLogin);

export { router as authRoutes };
