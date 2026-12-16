import { z } from "zod";

export const chatParamsSchema = z.object({
  chatId: z.uuid().transform((id) => id.toLowerCase()),
});

export const sendMessageSchema = z
  .object({
    senderId: z.uuid().transform((id) => id.toLowerCase()),

    text: z
      .string()
      .trim()
      .min(1, "Message cannot be empty")
      .max(5000, "Message cannot exceed 5000 characters"),
  })
  .strict();

export type ChatParams = z.infer<
  typeof chatParamsSchema
>;

export type SendMessageInput = z.infer<
  typeof sendMessageSchema
>;