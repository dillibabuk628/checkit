import { z } from "zod";

const taskSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
  dueAt: z.string().optional(),
  reminderAt: z.string().optional(),
  completed: z.boolean(),
  recurrence: z.enum(["none", "daily", "weekly", "custom"]),
  customIntervalDays: z.number().optional(),
  tagId: z.string().optional(),
  order: z.number(),
  createdAt: z.string(),
  updatedAt: z.string()
});

const checklistItemSchema = z.object({
  id: z.string(),
  title: z.string(),
  completed: z.boolean(),
  order: z.number(),
  createdAt: z.string()
});

const checklistSchema = z.object({
  id: z.string(),
  name: z.string(),
  items: z.array(checklistItemSchema),
  order: z.number(),
  createdAt: z.string(),
  updatedAt: z.string()
});

const tagSchema = z.object({
  id: z.string(),
  name: z.string(),
  color: z.string()
});

export const snapshotSchema = z.object({
  tasks: z.array(taskSchema),
  checklists: z.array(checklistSchema),
  tags: z.array(tagSchema),
  updatedAt: z.string().optional()
});

export type Snapshot = z.infer<typeof snapshotSchema>;
