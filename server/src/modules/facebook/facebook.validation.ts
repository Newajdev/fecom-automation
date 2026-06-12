import { z } from "zod";

export const facebookConnectCallbackSchema = z.object({
  code: z.string().min(1).optional(),
  state: z.string().min(1),
  error: z.string().optional(),
  error_reason: z.string().optional(),
  error_description: z.string().optional(),
});

export const connectSessionParamsSchema = z.object({
  sessionId: z.string().uuid(),
});

export const connectPagesSchema = z.object({
  sessionId: z.string().uuid(),
  pageIds: z
    .array(z.string().min(1))
    .min(1, "Select at least one page to connect"),
});

export const pageIdParamsSchema = z.object({
  id: z.string().uuid(),
});

export type FacebookConnectCallbackQuery = z.infer<
  typeof facebookConnectCallbackSchema
>;
export type ConnectPagesInput = z.infer<typeof connectPagesSchema>;
