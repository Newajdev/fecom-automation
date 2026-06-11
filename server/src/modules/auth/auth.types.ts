import type { UserRole } from "../../generated/prisma/client.js";

export type AuthTokens = {
  accessToken: string;
  refreshToken: string;
  accessTokenExpiresIn: string;
  refreshTokenExpiresIn: string;
};

export type AuthUserProfile = {
  id: string;
  authUserId: string;
  organizationId: string;
  role: UserRole;
  name: string;
  email: string;
  emailVerified: boolean;
  image: string | null;
};

export type AuthResponse = {
  user: AuthUserProfile;
  tokens: AuthTokens;
};

export type GoogleSignInResponse = {
  url: string;
  redirect: true;
};

export type GoogleSignInResult = GoogleSignInResponse & {
  responseHeaders?: Headers;
};

export type AuthServiceResult = AuthResponse & {
  responseHeaders?: Headers;
};
