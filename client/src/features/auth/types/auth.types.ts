export type UserRole =
  | "OWNER"
  | "ADMIN"
  | "MANAGER"
  | "SUPPORT_AGENT"
  | "VIEWER";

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

export type GoogleSignInResponse = {
  url: string;
  redirect: true;
};
