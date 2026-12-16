import { Router } from "express";

import { getUserChatsController } from "../controllers/user.controller.js";
import { validate } from "../middlewares/validate.middleware.js";
import { userParamsSchema } from "../validations/user.validation.js";

const router:Router = Router();

router.get(
  "/:userId/chats",
  validate({
    params: userParamsSchema,
  }),
  getUserChatsController
);

export default router;