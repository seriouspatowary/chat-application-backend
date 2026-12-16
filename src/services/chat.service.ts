import { pool } from "../config/database.js";
import { AppError } from "../utils/AppError.js";

import {
  findUsersByIds,
  insertDirectChat,
  findDirectChatByKey,
  insertChatMembers,
  checkChatAccess,
} from "../repositories/chat.repository.js";

import type {
  CreateChatResult,
} from "../types/chat.types.js";

import type {
  CreateChatInput,
} from "../validations/chat.validation.js";
import {
  insertGroupChat,
  insertGroupMembers,
} from "../repositories/chat.repository.js";

import type {
  GroupMember,
  CreateGroupResult,
} from "../types/chat.types.js";

import type {
  CreateGroupInput,
} from "../validations/chat.validation.js";


export async function createOrGetChat(
  input: CreateChatInput
): Promise<CreateChatResult> {
  const { userAId, userBId } = input;

  if (userAId === userBId) {
    throw new AppError(
      "Cannot create a chat with yourself",
      400
    );
  }

  const userIds = [userAId, userBId].sort();
  const directChatKey = userIds.join(":");

  const client = await pool.connect();

  try {
    await client.query(
      "BEGIN ISOLATION LEVEL READ COMMITTED"
    );

    const users = await findUsersByIds(
      client,
      userIds
    );

    if (users.length !== 2) {
      throw new AppError(
        "One or both users do not exist",
        404
      );
    }

    const newChat = await insertDirectChat(
      client,
      directChatKey
    );

    if (newChat) {
      await insertChatMembers(
        client,
        newChat.id,
        userIds
      );

      await client.query("COMMIT");

      return {
        chatId: newChat.id,
        created: true,
      };
    }

    const existingChat = await findDirectChatByKey(
      client,
      directChatKey
    );

    if (!existingChat) {
      throw new AppError(
        "Unable to retrieve existing chat",
        500
      );
    }

    await client.query("COMMIT");

    return {
      chatId: existingChat.id,
      created: false,
    };
  } catch (error: unknown) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export async function ensureChatMembership(
  chatId: string,
  userId: string
): Promise<void> {
  const access = await checkChatAccess(chatId, userId);

  if (!access.chat_exists) {
    throw new AppError("Chat not found", 404);
  }

  if (!access.is_member) {
    throw new AppError(
      "User is not a member of this chat",
      403
    );
  }
}



export async function createGroupChat(
  input: CreateGroupInput
): Promise<CreateGroupResult> {
  const { name, createdBy, memberIds } = input;

  const userIds = [createdBy, ...memberIds].sort();

  const members: GroupMember[] = [
    {
      userId: createdBy,
      role: "admin",
    },
    ...memberIds.map(
      (userId): GroupMember => ({
        userId,
        role: "member",
      })
    ),
  ];

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const users = await findUsersByIds(
      client,
      userIds
    );

    if (users.length !== userIds.length) {
      throw new AppError(
        "One or more users do not exist",
        404
      );
    }

    const chat = await insertGroupChat(client, name);

    await insertGroupMembers(
      client,
      chat.id,
      members
    );

    await client.query("COMMIT");

    return {
      chatId: chat.id,
      name,
      type: "group",
      createdBy,
      createdAt: chat.created_at.toISOString(),
      members,
    };
  } catch (error: unknown) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}