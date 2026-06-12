import type { PageAnalysisStatus } from "../../generated/prisma/client.js";

/** Stored in Redis while the user is on the Facebook OAuth dialog. */
export interface FacebookOAuthState {
  userId: string;
  organizationId: string;
}

/** A page returned by Graph API /me/accounts that the user may connect. */
export interface FacebookCandidatePage {
  facebookPageId: string;
  pageName: string;
  category: string | null;
  /** Long-lived page access token. Never sent to the client. */
  accessToken: string;
}

/** Stored in Redis after the OAuth callback, until the user picks pages. */
export interface FacebookConnectSession {
  organizationId: string;
  userId: string;
  pages: FacebookCandidatePage[];
}

/** Candidate page shape exposed to the client (no token). */
export interface FacebookCandidatePageDto {
  facebookPageId: string;
  pageName: string;
  category: string | null;
  alreadyConnected: boolean;
}

/** Connected page shape exposed to the client (no token). */
export interface FacebookPageDto {
  id: string;
  facebookPageId: string;
  pageName: string;
  analysisStatus: PageAnalysisStatus;
  connectedAt: string | null;
}

export interface PageConnectedEventPayload {
  pageId: string;
  facebookPageId: string;
  organizationId: string;
}
