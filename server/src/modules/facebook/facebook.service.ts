import { randomUUID } from "node:crypto";
import {
  AppError,
  ConflictError,
  NotFoundError,
  ValidationError,
} from "../../common/errors/app-error.js";
import {
  decryptSecret,
  encryptSecret,
} from "../../common/utils/encryption.js";
import { env } from "../../config/env.js";
import { eventBus } from "../../events/event-bus.js";
import { EventType } from "../../events/event-types.js";
import { redis } from "../../infrastructure/redis/client.js";
import { logger } from "../../infrastructure/logger/index.js";
import {
  FACEBOOK_CALLBACK_PATH,
  FACEBOOK_CONNECT_ERROR_CODES,
  FACEBOOK_CONNECT_SESSION_PREFIX,
  FACEBOOK_CONNECT_SESSION_TTL,
  FACEBOOK_OAUTH_SCOPES,
  FACEBOOK_OAUTH_STATE_PREFIX,
  FACEBOOK_OAUTH_STATE_TTL,
} from "./facebook.constants.js";
import {
  buildFacebookOAuthDialogUrl,
  facebookGraphClient,
} from "./facebook-graph.client.js";
import { facebookRepository } from "./facebook.repository.js";
import type {
  FacebookCandidatePageDto,
  FacebookConnectSession,
  FacebookOAuthState,
  FacebookPageDto,
  PageConnectedEventPayload,
} from "./facebook.types.js";
import type {
  ConnectPagesInput,
  FacebookConnectCallbackQuery,
} from "./facebook.validation.js";

function getCallbackRedirectUri(): string {
  return `${env.BETTER_AUTH_URL}${env.API_PREFIX}${FACEBOOK_CALLBACK_PATH}`;
}

function getDashboardFacebookUrl(): string {
  return `${env.CORS_ORIGIN}/dashboard/facebook`;
}

function assertFacebookAppConfigured(): void {
  if (!env.FACEBOOK_APP_ID || !env.FACEBOOK_APP_SECRET) {
    throw new AppError(
      "Facebook integration is not configured on the server",
      503,
      "FACEBOOK_NOT_CONFIGURED",
    );
  }
}

function toPageDto(page: {
  id: string;
  facebookPageId: string;
  pageName: string;
  analysisStatus: FacebookPageDto["analysisStatus"];
  connectedAt: Date | null;
}): FacebookPageDto {
  return {
    id: page.id,
    facebookPageId: page.facebookPageId,
    pageName: page.pageName,
    analysisStatus: page.analysisStatus,
    connectedAt: page.connectedAt?.toISOString() ?? null,
  };
}

export const facebookService = {
  /**
   * Step 1: builds the Facebook OAuth dialog URL. The random state is stored
   * in Redis bound to the requesting user/organization so the callback can
   * be tied back to them without relying on cookies.
   */
  async createConnectUrl(user: {
    id: string;
    organizationId: string;
  }): Promise<{ url: string }> {
    assertFacebookAppConfigured();

    const state = randomUUID();
    const statePayload: FacebookOAuthState = {
      userId: user.id,
      organizationId: user.organizationId,
    };

    await redis.set(
      `${FACEBOOK_OAUTH_STATE_PREFIX}${state}`,
      JSON.stringify(statePayload),
      "EX",
      FACEBOOK_OAUTH_STATE_TTL,
    );

    return {
      url: buildFacebookOAuthDialogUrl({
        redirectUri: getCallbackRedirectUri(),
        state,
        scopes: FACEBOOK_OAUTH_SCOPES,
      }),
    };
  },

  /**
   * Step 2: handles the browser redirect coming back from Facebook.
   * Exchanges the code, fetches the user's pages, and stashes them in a
   * short-lived Redis session. Always resolves to a client URL to redirect
   * to (success or error) — never throws to the error handler, because the
   * caller is a top-level browser navigation, not an XHR.
   */
  async handleConnectCallback(
    query: FacebookConnectCallbackQuery,
  ): Promise<string> {
    const dashboardUrl = getDashboardFacebookUrl();

    const stateKey = `${FACEBOOK_OAUTH_STATE_PREFIX}${query.state}`;
    const rawState = await redis.get(stateKey);

    if (!rawState) {
      return `${dashboardUrl}?fb_error=${FACEBOOK_CONNECT_ERROR_CODES.INVALID_STATE}`;
    }

    await redis.del(stateKey);
    const state = JSON.parse(rawState) as FacebookOAuthState;

    if (query.error || !query.code) {
      return `${dashboardUrl}?fb_error=${FACEBOOK_CONNECT_ERROR_CODES.ACCESS_DENIED}`;
    }

    try {
      const shortLivedToken = await facebookGraphClient.exchangeCodeForUserToken(
        query.code,
        getCallbackRedirectUri(),
      );
      const longLivedToken =
        await facebookGraphClient.exchangeForLongLivedUserToken(
          shortLivedToken,
        );
      const pages = await facebookGraphClient.listUserPages(longLivedToken);

      if (pages.length === 0) {
        return `${dashboardUrl}?fb_error=${FACEBOOK_CONNECT_ERROR_CODES.NO_PAGES}`;
      }

      const sessionId = randomUUID();
      const session: FacebookConnectSession = {
        organizationId: state.organizationId,
        userId: state.userId,
        pages,
      };

      await redis.set(
        `${FACEBOOK_CONNECT_SESSION_PREFIX}${sessionId}`,
        JSON.stringify(session),
        "EX",
        FACEBOOK_CONNECT_SESSION_TTL,
      );

      return `${dashboardUrl}?fb_session=${sessionId}`;
    } catch (err) {
      logger.error({ err }, "Facebook connect callback failed");
      return `${dashboardUrl}?fb_error=${FACEBOOK_CONNECT_ERROR_CODES.EXCHANGE_FAILED}`;
    }
  },

  /**
   * Step 3: lists the pages discovered during OAuth so the user can choose
   * which ones to connect. Tokens are stripped from the response.
   */
  async getConnectSessionPages(
    sessionId: string,
    organizationId: string,
  ): Promise<FacebookCandidatePageDto[]> {
    const session = await this.loadConnectSession(sessionId, organizationId);

    const existing = await facebookRepository.findConnectedFacebookPageIds(
      session.pages.map((page) => page.facebookPageId),
    );
    const connectedIds = new Set(existing.map((page) => page.facebookPageId));

    return session.pages.map((page) => ({
      facebookPageId: page.facebookPageId,
      pageName: page.pageName,
      category: page.category,
      alreadyConnected: connectedIds.has(page.facebookPageId),
    }));
  },

  /**
   * Step 4: connects the selected pages — subscribes the app to each page's
   * webhooks, stores the encrypted page token, and emits PAGE_CONNECTED.
   */
  async connectPages(
    input: ConnectPagesInput,
    organizationId: string,
  ): Promise<FacebookPageDto[]> {
    assertFacebookAppConfigured();

    const session = await this.loadConnectSession(
      input.sessionId,
      organizationId,
    );

    const selectedPages = session.pages.filter((page) =>
      input.pageIds.includes(page.facebookPageId),
    );

    if (selectedPages.length !== input.pageIds.length) {
      throw new ValidationError(
        "One or more selected pages are not part of this connect session",
      );
    }

    const existing = await facebookRepository.findConnectedFacebookPageIds(
      selectedPages.map((page) => page.facebookPageId),
    );
    const claimedByOtherOrg = existing.find(
      (page) => page.organizationId !== organizationId,
    );

    if (claimedByOtherOrg) {
      throw new ConflictError(
        "One of the selected pages is already connected to another organization",
      );
    }

    const connected: FacebookPageDto[] = [];

    for (const page of selectedPages) {
      await facebookGraphClient.subscribePageToWebhooks(
        page.facebookPageId,
        page.accessToken,
      );

      const record = await facebookRepository.upsertPage({
        organizationId,
        facebookPageId: page.facebookPageId,
        pageName: page.pageName,
        encryptedAccessToken: encryptSecret(page.accessToken),
      });

      await eventBus.publish<PageConnectedEventPayload>(
        EventType.PAGE_CONNECTED,
        {
          pageId: record.id,
          facebookPageId: record.facebookPageId,
          organizationId,
        },
      );

      connected.push(toPageDto(record));
    }

    await redis.del(`${FACEBOOK_CONNECT_SESSION_PREFIX}${input.sessionId}`);

    return connected;
  },

  async listPages(organizationId: string): Promise<FacebookPageDto[]> {
    const pages =
      await facebookRepository.listPagesByOrganization(organizationId);
    return pages.map(toPageDto);
  },

  async disconnectPage(id: string, organizationId: string): Promise<void> {
    const page = await facebookRepository.findPageById(id);

    if (!page || page.organizationId !== organizationId) {
      throw new NotFoundError("Facebook page not found");
    }

    try {
      await facebookGraphClient.unsubscribePageFromWebhooks(
        page.facebookPageId,
        decryptSecret(page.accessToken),
      );
    } catch (err) {
      logger.warn(
        { err, pageId: id },
        "Could not unsubscribe page webhooks during disconnect",
      );
    }

    await facebookRepository.deletePage(id);
  },

  async loadConnectSession(
    sessionId: string,
    organizationId: string,
  ): Promise<FacebookConnectSession> {
    const raw = await redis.get(
      `${FACEBOOK_CONNECT_SESSION_PREFIX}${sessionId}`,
    );

    if (!raw) {
      throw new NotFoundError(
        "This Facebook connect session has expired. Please reconnect.",
      );
    }

    const session = JSON.parse(raw) as FacebookConnectSession;

    if (session.organizationId !== organizationId) {
      throw new NotFoundError(
        "This Facebook connect session has expired. Please reconnect.",
      );
    }

    return session;
  },
};
