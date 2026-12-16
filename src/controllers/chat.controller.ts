import type {
  Request,
  Response,
  NextFunction,
} from "express";

import { createOrGetChat } from "../services/chat.service.js";
import { sendResponse } from "../utils/sendResponse.js";

import type {
  CreateChatInput,
} from "../validations/chat.validation.js";

export async function createChatController(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const input = res.locals.validated
      .body as CreateChatInput;

    const result = await createOrGetChat(input);

    sendResponse(
      res,
      result.created ? 201 : 200,
      result.created
        ? "Chat created successfully"
        : "Chat retrieved successfully",
      {
        chatId: result.chatId,
      }
    );
  } catch (error: unknown) {
    next(error);
  }
}