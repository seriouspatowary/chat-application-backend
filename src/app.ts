import express, { type Application } from "express";
import helmet from "helmet";
import cors from "cors";

import chatRoutes from "./routes/chat.routes.js";

import { sendResponse } from "./utils/sendResponse.js";
import { errorHandler } from "./middlewares/error.middleware.js";
import { notFoundHandler } from "./middlewares/notFound.middleware.js";
import userRoutes from "./routes/user.routes.js";

const app:Application = express();

app.disable("x-powered-by");

app.use(helmet());
app.use(cors());
app.use(express.json({ limit: "100kb" }));

app.get("/health", (_req, res) => {
  sendResponse(res, 200, "Chat backend is running");
});

app.use("/chat", chatRoutes);
app.use("/user", userRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;