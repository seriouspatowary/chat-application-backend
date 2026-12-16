import { Router } from "express";

import { createChatController } from "../controllers/chat.controller.js";

import {
  sendMessageController,
  getMessagesController,
} from "../controllers/message.controller.js";

import { validate } from "../middlewares/validate.middleware.js";

import { createChatSchema } from "../validations/chat.validation.js";

import {
  chatParamsSchema,
  sendMessageSchema,
  getMessagesQuerySchema,
} from "../validations/message.validation.js";
import { readMessageController } from "../controllers/message.controller.js";

import {
  messageParamsSchema,
  readMessageSchema,
} from "../validations/message.validation.js";

import { lastSeenController } from "../controllers/message.controller.js";
import { lastSeenSchema } from "../validations/message.validation.js";
import { createGroupController } from "../controllers/chat.controller.js";

import { createGroupSchema } from "../validations/chat.validation.js";
import {
  addGroupMembersController,
  removeGroupMemberController,
  renameGroupController,
} from "../controllers/group.controller.js";

import {
  addGroupMembersSchema,
  removeGroupMemberParamsSchema,
  removeGroupMemberSchema,
  renameGroupSchema,
} from "../validations/chat.validation.js";
import {
  editMessageController,
  deleteMessageController,
} from "../controllers/message.controller.js";

import {
  editMessageSchema,
  deleteMessageSchema,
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

router.get(
  "/:chatId/messages",
  validate({
    params: chatParamsSchema,
    query: getMessagesQuerySchema,
  }),
  getMessagesController
);

router.post(
  "/:chatId/message/:messageId/read",
  validate({
    params: messageParamsSchema,
    body: readMessageSchema,
  }),
  readMessageController
);


router.post(
  "/:chatId/lastseen",
  validate({
    params: chatParamsSchema,
    body: lastSeenSchema,
  }),
  lastSeenController
);

router.post(
  "/group/create",
  validate({
    body: createGroupSchema,
  }),
  createGroupController
);

router.post(
  "/:chatId/members",
  validate({
    params: chatParamsSchema,
    body: addGroupMembersSchema,
  }),
  addGroupMembersController
);

router.delete(
  "/:chatId/members/:userId",
  validate({
    params: removeGroupMemberParamsSchema,
    body: removeGroupMemberSchema,
  }),
  removeGroupMemberController
);

router.patch(
  "/:chatId/group",
  validate({
    params: chatParamsSchema,
    body: renameGroupSchema,
  }),
  renameGroupController
);

router.patch(
  "/:chatId/message/:messageId",
  validate({
    params: messageParamsSchema,
    body: editMessageSchema,
  }),
  editMessageController
);

router.delete(
  "/:chatId/message/:messageId",
  validate({
    params: messageParamsSchema,
    body: deleteMessageSchema,
  }),
  deleteMessageController
);

export default router;