import { z } from "zod";

export const createChatSchema = z
  .object({
    userAId: z.uuid().transform((id) => id.toLowerCase()),
    userBId: z.uuid().transform((id) => id.toLowerCase()),
  })
  .strict()
  .refine(
    (data) => data.userAId !== data.userBId,
    {
      message: "Cannot create a chat with yourself",
      path: ["userBId"],
    }
  );

export type CreateChatInput = z.infer<
  typeof createChatSchema
>;