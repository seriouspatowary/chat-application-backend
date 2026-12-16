import type {
  Request,
  Response,
  NextFunction,
} from "express";

import { getUserChats } from "../services/user.service.js";
import { sendResponse } from "../utils/sendResponse.js";

import type {
  UserParams,
} from "../validations/user.validation.js";

export async function getUserChatsController(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { userId } = res.locals.validated
      .params as UserParams;

    const chats = await getUserChats(userId);

    sendResponse(
      res,
      200,
      "User chats fetched successfully",
      chats
    );
  } catch (error: unknown) {
    next(error);
  }
}