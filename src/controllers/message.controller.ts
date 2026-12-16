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