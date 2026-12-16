import { ensureChatMembership } from "./chat.service.js";

import { insertMessage } from "../repositories/message.repository.js";

import type { MessageResponse } from "../types/message.types.js";

import type { SendMessageInput } from "../validations/message.validation.js";
import { chatExists } from "../repositories/chat.repository.js";
import { findMessages } from "../repositories/message.repository.js";
import { AppError } from "../utils/AppError.js";

import type {
  GetMessagesResult,
} from "../types/message.types.js";

import type {
  GetMessagesQuery,
} from "../validations/message.validation.js";

import { markMessageAsRead } from "../repositories/message.repository.js";

import type {
  ReadReceiptResponse,
} from "../types/message.types.js";

import type {
  ReadMessageInput,
} from "../validations/message.validation.js";

import { updateLastSeen } from "../repositories/message.repository.js";

import type {
  LastSeenResponse,
} from "../types/message.types.js";

import type {
  LastSeenInput,
} from "../validations/message.validation.js";

import {
  editMessage,
  deleteMessage,
} from "../repositories/message.repository.js";

import type {
  DeleteMessageResult,
} from "../types/message.types.js";

import type {
  EditMessageInput,
  DeleteMessageInput,
} from "../validations/message.validation.js";

export async function sendMessage(
  chatId: string,
  input: SendMessageInput
): Promise<MessageResponse> {
  const { senderId, text } = input;

  await ensureChatMembership(chatId, senderId);

  return insertMessage(chatId, senderId, text);
}

export async function getMessages(
  chatId: string,
  input: GetMessagesQuery
): Promise<GetMessagesResult> {
  const exists = await chatExists(chatId);

  if (!exists) {
    throw new AppError("Chat not found", 404);
  }

  return findMessages(
    chatId,
    input.limit,
    input.cursor
  );
}

export async function readMessage(
  chatId: string,
  messageId: string,
  input: ReadMessageInput
): Promise<ReadReceiptResponse> {
  const { userId } = input;

  await ensureChatMembership(chatId, userId);

  return markMessageAsRead(
    chatId,
    messageId,
    userId
  );
}

export async function setLastSeen(
  chatId: string,
  input: LastSeenInput
): Promise<LastSeenResponse> {
  const { userId, messageId } = input;

  await ensureChatMembership(chatId, userId);

  return updateLastSeen(
    chatId,
    userId,
    messageId
  );
}


export async function updateMessage(
  chatId: string,
  messageId: string,
  input: EditMessageInput
): Promise<MessageResponse> {
  const { senderId, text } = input;

  await ensureChatMembership(chatId, senderId);

  return editMessage(
    chatId,
    messageId,
    senderId,
    text
  );
}

export async function removeMessage(
  chatId: string,
  messageId: string,
  input: DeleteMessageInput
): Promise<DeleteMessageResult> {
  const { senderId } = input;

  await ensureChatMembership(chatId, senderId);

  return deleteMessage(
    chatId,
    messageId,
    senderId
  );
}