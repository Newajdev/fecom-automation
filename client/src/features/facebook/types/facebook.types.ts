export type PageAnalysisStatus =
  | "PENDING"
  | "PROCESSING"
  | "COMPLETED"
  | "FAILED";

export type FacebookPage = {
  id: string;
  facebookPageId: string;
  pageName: string;
  analysisStatus: PageAnalysisStatus;
  connectedAt: string | null;
};

export type FacebookCandidatePage = {
  facebookPageId: string;
  pageName: string;
  category: string | null;
  alreadyConnected: boolean;
};

export type FacebookConnectUrlResponse = {
  url: string;
};

export type ConnectPagesInput = {
  sessionId: string;
  pageIds: string[];
};

/** Error codes the server can append as ?fb_error= after the OAuth redirect. */
export const FACEBOOK_CONNECT_ERROR_MESSAGES: Record<string, string> = {
  access_denied:
    "Facebook access was cancelled or denied. Please try connecting again.",
  invalid_state:
    "The connection attempt expired or was invalid. Please try again.",
  no_pages:
    "No Facebook pages were found on your account. Make sure you manage at least one page.",
  exchange_failed:
    "We couldn't complete the connection with Facebook. Please try again.",
};
