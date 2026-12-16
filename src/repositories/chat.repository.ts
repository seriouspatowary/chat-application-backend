import type { PoolClient } from "pg";
import type {
  ChatRow,
  UserIdRow,
} from "../types/chat.types.js";
import type { ChatAccessRow } from "../types/message.types.js";
import { pool } from "../config/database.js";
import type { UserChatRow } from "../types/chat.types.js";
import type { GroupMember } from "../types/chat.types.js";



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


export async function checkChatAccess(
  chatId: string,
  userId: string
): Promise<ChatAccessRow> {
  const result = await pool.query<ChatAccessRow>(
    `SELECT
      EXISTS (
        SELECT 1
        FROM chats
        WHERE id = $1
      ) AS chat_exists,
      EXISTS (
        SELECT 1
        FROM chat_members
        WHERE chat_id = $1
        AND user_id = $2
      ) AS is_member`,
    [chatId, userId]
  );

  const access = result.rows[0];

  if (!access) {
    throw new Error("Unable to verify chat access");
  }

  return access;
}

export async function chatExists(
  chatId: string
): Promise<boolean> {
  const result = await pool.query<{
    exists: boolean;
  }>(
    `SELECT EXISTS (
      SELECT 1
      FROM chats
      WHERE id = $1
    ) AS exists`,
    [chatId]
  );

  return result.rows[0]?.exists ?? false;
}

export async function findChatsByUserId(
  userId: string
): Promise<UserChatRow[]> {
  const result = await pool.query<UserChatRow>(
    `SELECT
      c.id,
      c.type,
      c.name,
      c.created_at,
      ARRAY_AGG(cm.user_id ORDER BY cm.user_id) AS member_ids
    FROM chats c
    INNER JOIN chat_members cm
      ON c.id = cm.chat_id
    WHERE EXISTS (
      SELECT 1
      FROM chat_members membership
      WHERE membership.chat_id = c.id
      AND membership.user_id = $1
    )
    GROUP BY c.id, c.type, c.name, c.created_at
    ORDER BY c.created_at DESC, c.id DESC`,
    [userId]
  );

  return result.rows;
}

export async function insertGroupChat(
  client: PoolClient,
  name: string
): Promise<ChatRow> {
  const result = await client.query<ChatRow>(
    `INSERT INTO chats (type, name)
     VALUES ('group', $1)
     RETURNING *`,
    [name]
  );

  const chat = result.rows[0];

  if (!chat) {
    throw new Error("Unable to create group chat");
  }

  return chat;
}


export async function insertGroupMembers(
  client: PoolClient,
  chatId: string,
  members: GroupMember[]
): Promise<void> {
  const userIds = members.map((member) => member.userId);
  const roles = members.map((member) => member.role);

  await client.query(
    `INSERT INTO chat_members (chat_id, user_id, role)
     SELECT $1::uuid, user_id, role
     FROM unnest(
       $2::uuid[],
       $3::varchar[]
     ) AS members(user_id, role)`,
    [chatId, userIds, roles]
  );
}


export async function findChatForUpdate(
  client: PoolClient,
  chatId: string
): Promise<ChatRow | null> {
  const result = await client.query<ChatRow>(
    `SELECT *
     FROM chats
     WHERE id = $1
     FOR UPDATE`,
    [chatId]
  );

  return result.rows[0] ?? null;
}


export async function findGroupMembers(
  client: PoolClient,
  chatId: string
): Promise<GroupMember[]> {
  const result = await client.query<GroupMember>(
    `SELECT
       user_id AS "userId",
       role
     FROM chat_members
     WHERE chat_id = $1
     ORDER BY joined_at ASC, user_id ASC`,
    [chatId]
  );

  return result.rows;
}


export async function deleteGroupMember(
  client: PoolClient,
  chatId: string,
  userId: string
): Promise<void> {
  await client.query(
    `DELETE FROM chat_members
     WHERE chat_id = $1
     AND user_id = $2`,
    [chatId, userId]
  );
}

export async function updateGroupName(
  client: PoolClient,
  chatId: string,
  name: string
): Promise<void> {
  await client.query(
    `UPDATE chats
     SET name = $2
     WHERE id = $1`,
    [chatId, name]
  );
}