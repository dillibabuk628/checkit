import type { Request, Response } from "express";
import { snapshotSchema } from "../models/snapshotModel.js";
import { readSnapshot, writeSnapshot } from "../services/syncService.js";

export const getSnapshot = async (_request: Request, response: Response) => {
  try {
    response.json(await readSnapshot());
  } catch (error) {
    response.status(500).json({ message: error instanceof Error ? error.message : "Could not read snapshot" });
  }
};

export const putSnapshot = async (request: Request, response: Response) => {
  try {
    const snapshot = snapshotSchema.parse(request.body);
    response.json(await writeSnapshot(snapshot));
  } catch (error) {
    response.status(400).json({ message: error instanceof Error ? error.message : "Invalid snapshot" });
  }
};
