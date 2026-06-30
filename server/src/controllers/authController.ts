import type { Request, Response } from "express";
import { z } from "zod";
import { createSession } from "../services/authService.js";

const authSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).optional()
});

export const signUp = async (request: Request, response: Response) => {
  try {
    const body = authSchema.parse(request.body);
    const session = await createSession(body.email);
    response.status(201).json({ ...session, verificationRequired: true });
  } catch (error) {
    response.status(400).json({ message: error instanceof Error ? error.message : "Invalid sign-up request" });
  }
};

export const signIn = async (request: Request, response: Response) => {
  try {
    const body = authSchema.parse(request.body);
    const session = await createSession(body.email);
    response.json(session);
  } catch (error) {
    response.status(400).json({ message: error instanceof Error ? error.message : "Invalid sign-in request" });
  }
};
