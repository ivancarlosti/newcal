import { z } from "zod";

export const appDataSchema = z.object({}).catchall(z.any());

export const appKeysSchema = z.object({
  invite_link: z.string().min(1),
});
