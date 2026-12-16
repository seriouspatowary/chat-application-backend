import { Router } from "express";

import { createChatController } from "../controllers/chat.controller.js";
import { sendMessageController } from "../controllers/message.controller.js";

import { validate } from "../middlewares/validate.middleware.js";

import { createChatSchema } from "../validations/chat.validation.js";

import {
  chatParamsSchema,
  sendMessageSchema,
} from "../validations/message.validation.js";

const router:Router = Router();

router.post(
  "/create",
  validate({ body: createChatSchema }),
  createChatController
);

router.post(
  "/:chatId/message/send",
  validate({
    params: chatParamsSchema,
    body: sendMessageSchema,
  }),
  sendMessageController
);

export default router;