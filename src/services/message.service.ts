import { ensureChatMembership } from "./chat.service.js";

import { insertMessage } from "../repositories/message.repository.js";

import type { MessageResponse } from "../types/message.types.js";

import type { SendMessageInput } from "../validations/message.validation.js";

export async function sendMessage(
  chatId: string,
  input: SendMessageInput
): Promise<MessageResponse> {
  const { senderId, text } = input;

  await ensureChatMembership(chatId, senderId);

  return insertMessage(chatId, senderId, text);
}