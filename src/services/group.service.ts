import type { PoolClient } from "pg";

import { AppError } from "../utils/AppError.js";
import { withTransaction } from "../utils/withTransaction.js";

import {
  findChatForUpdate,
  findGroupMembers,
  findUsersByIds,
  insertGroupMembers,
  deleteGroupMember,
  updateGroupName,
} from "../repositories/chat.repository.js";

import type {
  GroupMember,
} from "../types/chat.types.js";

import type {
  AddGroupMembersInput,
  RemoveGroupMemberInput,
  RenameGroupInput,
} from "../validations/chat.validation.js";

async function ensureGroupAdmin(
  client: PoolClient,
  chatId: string,
  adminId: string
): Promise<GroupMember[]> {
  const chat = await findChatForUpdate(client, chatId);

  if (!chat) {
    throw new AppError("Chat not found", 404);
  }

  if (chat.type !== "group") {
    throw new AppError(
      "Operation is only allowed for group chats",
      400
    );
  }

  const members = await findGroupMembers(client, chatId);

  const admin = members.find(
    (member) => member.userId === adminId
  );

  if (!admin || admin.role !== "admin") {
    throw new AppError(
      "Only group administrators can perform this operation",
      403
    );
  }

  return members;
}

export async function addGroupMembers(
  chatId: string,
  input: AddGroupMembersInput
): Promise<GroupMember[]> {
  const { adminId, memberIds } = input;

  return withTransaction(async (client) => {
    const members = await ensureGroupAdmin(
      client,
      chatId,
      adminId
    );

    const existingIds = new Set(
      members.map((member) => member.userId)
    );

    const alreadyExists = memberIds.some(
      (userId) => existingIds.has(userId)
    );

    if (alreadyExists) {
      throw new AppError(
        "One or more users are already group members",
        409
      );
    }

    if (members.length + memberIds.length > 100) {
      throw new AppError(
        "Group cannot exceed 100 members",
        400
      );
    }

    const users = await findUsersByIds(
      client,
      [...memberIds].sort()
    );

    if (users.length !== memberIds.length) {
      throw new AppError(
        "One or more users do not exist",
        404
      );
    }

    const newMembers: GroupMember[] = memberIds.map(
      (userId) => ({
        userId,
        role: "member",
      })
    );

    await insertGroupMembers(
      client,
      chatId,
      newMembers
    );

    return findGroupMembers(client, chatId);
  });
}

export async function removeGroupMember(
  chatId: string,
  userId: string,
  input: RemoveGroupMemberInput
): Promise<GroupMember[]> {
  return withTransaction(async (client) => {
    const members = await ensureGroupAdmin(
      client,
      chatId,
      input.adminId
    );

    const target = members.find(
      (member) => member.userId === userId
    );

    if (!target) {
      throw new AppError(
        "User is not a group member",
        404
      );
    }

    if (target.role === "admin") {
      throw new AppError(
        "Group administrator cannot be removed",
        400
      );
    }

    if (members.length <= 3) {
      throw new AppError(
        "Group must contain at least three members",
        400
      );
    }

    await deleteGroupMember(
      client,
      chatId,
      userId
    );

    return findGroupMembers(client, chatId);
  });
}

export async function renameGroup(
  chatId: string,
  input: RenameGroupInput
): Promise<{ chatId: string; name: string }> {
  return withTransaction(async (client) => {
    await ensureGroupAdmin(
      client,
      chatId,
      input.adminId
    );

    await updateGroupName(
      client,
      chatId,
      input.name
    );

    return {
      chatId,
      name: input.name,
    };
  });
}