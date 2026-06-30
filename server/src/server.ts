import cors from "cors";
import express from "express";
import helmet from "helmet";
import { authRouter } from "./routes/authRoutes.js";
import { syncRouter } from "./routes/syncRoutes.js";

export const createServer = () => {
  const app = express();
  app.use(helmet());
  app.use(cors());
  app.use(express.json({ limit: "1mb" }));

  app.get("/health", (_request, response) => {
    response.json({ ok: true, service: "listit-api" });
  });

  app.use("/api/auth", authRouter);
  app.use("/api/sync", syncRouter);

  app.use((error: Error, _request: express.Request, response: express.Response, _next: express.NextFunction) => {
    response.status(500).json({ message: error.message || "Unexpected server error" });
  });

  return app;
};
