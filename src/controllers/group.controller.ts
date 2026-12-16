import type {
  Request,
  Response,
  NextFunction,
} from "express";

import {
  addGroupMembers,
  removeGroupMember,
  renameGroup,
} from "../services/group.service.js";

import { sendResponse } from "../utils/sendResponse.js";

import type {
  ChatParams,
} from "../validations/message.validation.js";

import type {
  AddGroupMembersInput,
  RemoveGroupMemberParams,
  RemoveGroupMemberInput,
  RenameGroupInput,
} from "../validations/chat.validation.js";

export async function addGroupMembersController(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { chatId } = res.locals.validated
      .params as ChatParams;

    const input = res.locals.validated
      .body as AddGroupMembersInput;

    const members = await addGroupMembers(chatId, input);

    sendResponse(
      res,
      200,
      "Group members added successfully",
      {
        chatId,
        members,
      }
    );
  } catch (error: unknown) {
    next(error);
  }
}

export async function removeGroupMemberController(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { chatId, userId } = res.locals.validated
      .params as RemoveGroupMemberParams;

    const input = res.locals.validated
      .body as RemoveGroupMemberInput;

    const members = await removeGroupMember(
      chatId,
      userId,
      input
    );

    sendResponse(
      res,
      200,
      "Group member removed successfully",
      {
        chatId,
        members,
      }
    );
  } catch (error: unknown) {
    next(error);
  }
}

export async function renameGroupController(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { chatId } = res.locals.validated
      .params as ChatParams;

    const input = res.locals.validated
      .body as RenameGroupInput;

    const result = await renameGroup(chatId, input);

    sendResponse(
      res,
      200,
      "Group renamed successfully",
      result
    );
  } catch (error: unknown) {
    next(error);
  }
}