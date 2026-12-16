import type {
  Request,
  Response,
  NextFunction,
} from "express";

import { sendMessage } from "../services/message.service.js";
import { sendResponse } from "../utils/sendResponse.js";

import type {
  ChatParams,
  SendMessageInput,
} from "../validations/message.validation.js";

import { getMessages } from "../services/message.service.js";

import type {
  GetMessagesQuery,
} from "../validations/message.validation.js";

import { readMessage } from "../services/message.service.js";

import type {
  MessageParams,
  ReadMessageInput,
} from "../validations/message.validation.js";
import { setLastSeen } from "../services/message.service.js";

import type {
  LastSeenInput,
} from "../validations/message.validation.js";

import {
  updateMessage,
  removeMessage,
} from "../services/message.service.js";

import type {
  EditMessageInput,
  DeleteMessageInput,
} from "../validations/message.validation.js";

export async function sendMessageController(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { chatId } = res.locals.validated
      .params as ChatParams;

    const input = res.locals.validated
      .body as SendMessageInput;

    const message = await sendMessage(chatId, input);

    sendResponse(
      res,
      201,
      "Message sent successfully",
      message
    );
  } catch (error: unknown) {
    next(error);
  }
}


export async function getMessagesController(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { chatId } = res.locals.validated
      .params as ChatParams;

    const query = res.locals.validated
      .query as GetMessagesQuery;

    const result = await getMessages(chatId, query);

    sendResponse(
      res,
      200,
      "Messages fetched successfully",
      result.messages,
      result.pagination
    );
  } catch (error: unknown) {
    next(error);
  }
}

export async function readMessageController(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { chatId, messageId } = res.locals.validated
      .params as MessageParams;

    const input = res.locals.validated
      .body as ReadMessageInput;

    const result = await readMessage(
      chatId,
      messageId,
      input
    );

    sendResponse(
      res,
      200,
      result.alreadyRead
        ? "Message already marked as read"
        : "Message marked as read successfully",
      result
    );
  } catch (error: unknown) {
    next(error);
  }
}


export async function lastSeenController(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { chatId } = res.locals.validated
      .params as ChatParams;

    const input = res.locals.validated
      .body as LastSeenInput;

    const result = await setLastSeen(chatId, input);

    sendResponse(
      res,
      200,
      result.updated
        ? "Last seen updated successfully"
        : "Last seen is already up to date",
      result
    );
  } catch (error: unknown) {
    next(error);
  }
}

export async function editMessageController(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { chatId, messageId } = res.locals.validated
      .params as MessageParams;

    const input = res.locals.validated
      .body as EditMessageInput;

    const result = await updateMessage(
      chatId,
      messageId,
      input
    );

    sendResponse(
      res,
      200,
      "Message updated successfully",
      result
    );
  } catch (error: unknown) {
    next(error);
  }
}

export async function deleteMessageController(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { chatId, messageId } = res.locals.validated
      .params as MessageParams;

    const input = res.locals.validated
      .body as DeleteMessageInput;

    const result = await removeMessage(
      chatId,
      messageId,
      input
    );

    sendResponse(
      res,
      200,
      result.alreadyDeleted
        ? "Message already deleted"
        : "Message deleted successfully",
      result
    );
  } catch (error: unknown) {
    next(error);
  }
}