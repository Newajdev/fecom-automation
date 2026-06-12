export const FACEBOOK_ROUTES = {
  CONNECT_URL: "/connect/url",
  CONNECT_CALLBACK: "/connect/callback",
  CONNECT_SESSION: "/connect/sessions/:sessionId",
  PAGES: "/pages",
  PAGE_BY_ID: "/pages/:id",
} as const;

/** Path Facebook redirects back to after the OAuth dialog (relative to API prefix). */
export const FACEBOOK_CALLBACK_PATH = "/facebook/connect/callback";

/** Permissions requested in the OAuth dialog so the app can manage page messaging. */
export const FACEBOOK_OAUTH_SCOPES = [
  "pages_show_list",
  "pages_messaging",
  "pages_read_engagement",
  "pages_manage_metadata",
  "business_management",
] as const;

/** Webhook fields the app subscribes to on each connected page. */
export const FACEBOOK_SUBSCRIBED_FIELDS = [
  "messages",
  "messaging_postbacks",
] as const;

export const FACEBOOK_OAUTH_STATE_PREFIX = "fb:connect:state:";
export const FACEBOOK_CONNECT_SESSION_PREFIX = "fb:connect:session:";

/** TTL (seconds) for OAuth state and the page-selection session. */
export const FACEBOOK_OAUTH_STATE_TTL = 60 * 10;
export const FACEBOOK_CONNECT_SESSION_TTL = 60 * 15;

export const FACEBOOK_CONNECT_ERROR_CODES = {
  ACCESS_DENIED: "access_denied",
  INVALID_STATE: "invalid_state",
  NO_PAGES: "no_pages",
  EXCHANGE_FAILED: "exchange_failed",
} as const;

export type FacebookConnectErrorCode =
  (typeof FACEBOOK_CONNECT_ERROR_CODES)[keyof typeof FACEBOOK_CONNECT_ERROR_CODES];
