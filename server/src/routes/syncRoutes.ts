import { Router } from "express";
import { getSnapshot, putSnapshot } from "../controllers/syncController.js";

export const syncRouter = Router();

syncRouter.get("/snapshot", getSnapshot);
syncRouter.put("/snapshot", putSnapshot);
