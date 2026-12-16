import type { PoolClient } from "pg";
import type {
  ChatRow,
  UserIdRow,
} from "../types/chat.types.js";

export async function findUsersByIds(
  client: PoolClient,
  userIds: string[]
): Promise<UserIdRow[]> {
  const result = await client.query<UserIdRow>(
    `SELECT id
     FROM users
     WHERE id = ANY($1::uuid[])
     FOR KEY SHARE`,
    [userIds]
  );

  return result.rows;
}

export async function insertDirectChat(
  client: PoolClient,
  directChatKey: string
): Promise<ChatRow | null> {
  const result = await client.query<ChatRow>(
    `INSERT INTO chats (type, direct_chat_key)
     VALUES ('direct', $1)
     ON CONFLICT (direct_chat_key) DO NOTHING
     RETURNING *`,
    [directChatKey]
  );

  return result.rows[0] ?? null;
}

export async function findDirectChatByKey(
  client: PoolClient,
  directChatKey: string
): Promise<ChatRow | null> {
  const result = await client.query<ChatRow>(
    `SELECT *
     FROM chats
     WHERE direct_chat_key = $1`,
    [directChatKey]
  );

  return result.rows[0] ?? null;
}

export async function insertChatMembers(
  client: PoolClient,
  chatId: string,
  userIds: string[]
): Promise<void> {
  await client.query(
    `INSERT INTO chat_members (chat_id, user_id)
     SELECT $1::uuid, user_id
     FROM unnest($2::uuid[]) AS members(user_id)`,
    [chatId, userIds]
  );
}