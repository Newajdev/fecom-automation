import type { Request, Response } from "express";

declare global {
  namespace Express {
    interface Request {
      rawBody?: Buffer;
    }
  }
}

export function captureRawBody(
  req: Request,
  _res: Response,
  buf: Buffer,
  _encoding: string,
): void {
  if (buf?.length) {
    req.rawBody = buf;
  }
}
