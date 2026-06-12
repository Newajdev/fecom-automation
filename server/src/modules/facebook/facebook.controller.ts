import type { Request, Response } from "express";
import { asyncHandler } from "../../common/middleware/async-handler.js";
import { UnauthorizedError } from "../../common/errors/app-error.js";
import { facebookService } from "./facebook.service.js";
import {
  connectPagesSchema,
  connectSessionParamsSchema,
  facebookConnectCallbackSchema,
  pageIdParamsSchema,
} from "./facebook.validation.js";

function requireUser(req: Request) {
  if (!req.user) {
    throw new UnauthorizedError();
  }
  return req.user;
}

export const getConnectUrl = asyncHandler(
  async (req: Request, res: Response) => {
    const user = requireUser(req);
    const data = await facebookService.createConnectUrl(user);
    res.status(200).json({ success: true, data });
  },
);

export const handleConnectCallback = asyncHandler(
  async (req: Request, res: Response) => {
    const query = facebookConnectCallbackSchema.parse(req.query);
    const redirectUrl = await facebookService.handleConnectCallback(query);
    res.redirect(redirectUrl);
  },
);

export const getConnectSessionPages = asyncHandler(
  async (req: Request, res: Response) => {
    const user = requireUser(req);
    const { sessionId } = connectSessionParamsSchema.parse(req.params);
    const data = await facebookService.getConnectSessionPages(
      sessionId,
      user.organizationId,
    );
    res.status(200).json({ success: true, data });
  },
);

export const connectPages = asyncHandler(
  async (req: Request, res: Response) => {
    const user = requireUser(req);
    const input = connectPagesSchema.parse(req.body);
    const data = await facebookService.connectPages(
      input,
      user.organizationId,
    );
    res.status(201).json({ success: true, data });
  },
);

export const listPages = asyncHandler(async (req: Request, res: Response) => {
  const user = requireUser(req);
  const data = await facebookService.listPages(user.organizationId);
  res.status(200).json({ success: true, data });
});

export const disconnectPage = asyncHandler(
  async (req: Request, res: Response) => {
    const user = requireUser(req);
    const { id } = pageIdParamsSchema.parse(req.params);
    await facebookService.disconnectPage(id, user.organizationId);
    res.status(200).json({
      success: true,
      data: { message: "Facebook page disconnected" },
    });
  },
);
