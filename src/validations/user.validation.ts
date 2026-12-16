import { z } from "zod";

export const userParamsSchema = z
  .object({
    userId: z.uuid().transform((id) => id.toLowerCase()),
  })
  .strict();

export type UserParams = z.infer<
  typeof userParamsSchema
>;