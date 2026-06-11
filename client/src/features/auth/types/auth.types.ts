export type UserRole =
  | "SYSTEM_ADMIN"
  | "SYSTEM_MANAGER"
  | "OWNER"
  | "MANAGER"
  | "SUPPORT_AGENT"
  | "ORDER_MANAGER";

export type AuthUser = {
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
  user: AuthUser;
};

export type RegisterResponse =
  | AuthResponse
  | { message: string; user?: AuthUser };

export type MessageResponse = {
  message: string;
};

export type SocialSignInResponse = {
  url: string;
  redirect: true;
};

export type GoogleSignInResponse = SocialSignInResponse;
export type FacebookSignInResponse = SocialSignInResponse;
