import { Router } from "express";
import { createChatController } from "../controllers/chat.controller.js";
import { validate } from "../middlewares/validate.middleware.js";
import { createChatSchema } from "../validations/chat.validation.js";

const router:Router = Router();

router.post(
  "/create",
  validate({ body: createChatSchema }),
  createChatController
);

export default router;