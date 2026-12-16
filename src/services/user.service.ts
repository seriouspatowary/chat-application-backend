import { userExists } from "../repositories/user.repository.js";
import { findChatsByUserId } from "../repositories/chat.repository.js";
import { AppError } from "../utils/AppError.js";

import type {
  UserChatResponse,
} from "../types/chat.types.js";

export async function getUserChats(
  userId: string
): Promise<UserChatResponse[]> {
  const exists = await userExists(userId);

  if (!exists) {
    throw new AppError("User not found", 404);
  }

  const chats = await findChatsByUserId(userId);

  return chats.map((chat) => ({
    chatId: chat.id,
    type: chat.type,
    name: chat.name,
    createdAt: chat.created_at.toISOString(),
    memberIds: chat.member_ids,
  }));
}