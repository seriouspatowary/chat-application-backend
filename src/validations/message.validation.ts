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

export const getMessagesQuerySchema = z
  .object({
    limit: z.coerce
      .number()
      .int()
      .min(1)
      .max(100)
      .default(50),

    cursor: z
      .string()
      .regex(/^[a-zA-Z0-9]{20}$/, "Invalid message cursor")
      .optional(),
  })
  .strict();

export type GetMessagesQuery = z.infer<
  typeof getMessagesQuerySchema
>;


export const messageParamsSchema = chatParamsSchema.extend({
  messageId: z
    .string()
    .regex(/^[a-zA-Z0-9]{20}$/, "Invalid message ID"),
});

export const readMessageSchema = z
  .object({
    userId: z.uuid().transform((id) => id.toLowerCase()),
  })
  .strict();

export type MessageParams = z.infer<
  typeof messageParamsSchema
>;

export type ReadMessageInput = z.infer<
  typeof readMessageSchema
>;

export const lastSeenSchema = z
  .object({
    userId: z.uuid().transform((id) => id.toLowerCase()),
    messageId: z
      .string()
      .regex(/^[a-zA-Z0-9]{20}$/, "Invalid message ID"),
  })
  .strict();

export type LastSeenInput = z.infer<
  typeof lastSeenSchema
>;

export const editMessageSchema = z
  .object({
    senderId: z.uuid().transform((id) => id.toLowerCase()),
    text: z
      .string()
      .trim()
      .min(1, "Message cannot be empty")
      .max(5000, "Message cannot exceed 5000 characters"),
  })
  .strict();

export const deleteMessageSchema = z
  .object({
    senderId: z.uuid().transform((id) => id.toLowerCase()),
  })
  .strict();

export type EditMessageInput = z.infer<
  typeof editMessageSchema
>;

export type DeleteMessageInput = z.infer<
  typeof deleteMessageSchema
>;