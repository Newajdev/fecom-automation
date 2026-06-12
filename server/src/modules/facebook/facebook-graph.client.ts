import { AppError } from "../../common/errors/app-error.js";
import { env } from "../../config/env.js";
import { logger } from "../../infrastructure/logger/index.js";
import { FACEBOOK_SUBSCRIBED_FIELDS } from "./facebook.constants.js";
import type { FacebookCandidatePage } from "./facebook.types.js";

const GRAPH_BASE_URL = "https://graph.facebook.com";

interface GraphErrorBody {
  error?: {
    message?: string;
    type?: string;
    code?: number;
  };
}

function graphUrl(path: string, params: Record<string, string>): string {
  const url = new URL(
    `/${env.FACEBOOK_GRAPH_API_VERSION}${path}`,
    GRAPH_BASE_URL,
  );

  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value);
  }

  return url.toString();
}

async function graphRequest<T>(
  path: string,
  params: Record<string, string>,
  init?: RequestInit,
): Promise<T> {
  const response = await fetch(graphUrl(path, params), init);
  const body = (await response.json()) as T & GraphErrorBody;

  if (!response.ok || body.error) {
    logger.error(
      { path, status: response.status, error: body.error },
      "Facebook Graph API request failed",
    );
    throw new AppError(
      body.error?.message ?? "Facebook Graph API request failed",
      502,
      "FACEBOOK_GRAPH_ERROR",
    );
  }

  return body;
}

export const facebookGraphClient = {
  /** Exchanges the OAuth dialog code for a short-lived user access token. */
  async exchangeCodeForUserToken(
    code: string,
    redirectUri: string,
  ): Promise<string> {
    const data = await graphRequest<{ access_token: string }>(
      "/oauth/access_token",
      {
        client_id: env.FACEBOOK_APP_ID ?? "",
        client_secret: env.FACEBOOK_APP_SECRET ?? "",
        redirect_uri: redirectUri,
        code,
      },
    );

    return data.access_token;
  },

  /** Exchanges a short-lived user token for a long-lived one (~60 days). */
  async exchangeForLongLivedUserToken(userToken: string): Promise<string> {
    const data = await graphRequest<{ access_token: string }>(
      "/oauth/access_token",
      {
        grant_type: "fb_exchange_token",
        client_id: env.FACEBOOK_APP_ID ?? "",
        client_secret: env.FACEBOOK_APP_SECRET ?? "",
        fb_exchange_token: userToken,
      },
    );

    return data.access_token;
  },

  /**
   * Lists pages the user manages. Page tokens derived from a long-lived
   * user token do not expire.
   */
  async listUserPages(userToken: string): Promise<FacebookCandidatePage[]> {
    const pages: FacebookCandidatePage[] = [];
    let path = "/me/accounts";
    let params: Record<string, string> = {
      fields: "id,name,category,access_token",
      limit: "100",
      access_token: userToken,
    };

    for (;;) {
      const data = await graphRequest<{
        data: Array<{
          id: string;
          name: string;
          category?: string;
          access_token: string;
        }>;
        paging?: { next?: string; cursors?: { after?: string } };
      }>(path, params);

      for (const page of data.data) {
        pages.push({
          facebookPageId: page.id,
          pageName: page.name,
          category: page.category ?? null,
          accessToken: page.access_token,
        });
      }

      const after = data.paging?.next ? data.paging.cursors?.after : undefined;
      if (!after) {
        break;
      }
      params = { ...params, after };
    }

    return pages;
  },

  /** Subscribes the app to the page's webhook events. */
  async subscribePageToWebhooks(
    facebookPageId: string,
    pageAccessToken: string,
  ): Promise<void> {
    await graphRequest<{ success: boolean }>(
      `/${facebookPageId}/subscribed_apps`,
      {
        subscribed_fields: FACEBOOK_SUBSCRIBED_FIELDS.join(","),
        access_token: pageAccessToken,
      },
      { method: "POST" },
    );
  },

  /** Removes the app's webhook subscription from the page. Best-effort. */
  async unsubscribePageFromWebhooks(
    facebookPageId: string,
    pageAccessToken: string,
  ): Promise<void> {
    try {
      await graphRequest<{ success: boolean }>(
        `/${facebookPageId}/subscribed_apps`,
        { access_token: pageAccessToken },
        { method: "DELETE" },
      );
    } catch (err) {
      logger.warn(
        { err, facebookPageId },
        "Failed to unsubscribe page from webhooks; continuing disconnect",
      );
    }
  },
};

export function buildFacebookOAuthDialogUrl(input: {
  redirectUri: string;
  state: string;
  scopes: readonly string[];
}): string {
  const url = new URL(
    `/${env.FACEBOOK_GRAPH_API_VERSION}/dialog/oauth`,
    "https://www.facebook.com",
  );

  url.searchParams.set("client_id", env.FACEBOOK_APP_ID ?? "");
  url.searchParams.set("redirect_uri", input.redirectUri);
  url.searchParams.set("state", input.state);
  url.searchParams.set("scope", input.scopes.join(","));
  url.searchParams.set("response_type", "code");

  return url.toString();
}
