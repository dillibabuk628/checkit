export type ThemeMode = "light" | "dark";
export type SessionMode = "guest" | "registered";
export type Recurrence = "none" | "daily" | "weekly" | "custom";
export type SortMode = "manual" | "dueDate" | "createdAt";
export type TaskFilter = "all" | "today" | "overdue" | "completed";

export interface UserProfile {
  mode: SessionMode;
  email?: string;
  dailyDigest: boolean;
}

export interface Tag {
  id: string;
  name: string;
  color: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  dueAt?: string;
  reminderAt?: string;
  completed: boolean;
  recurrence: Recurrence;
  customIntervalDays?: number;
  tagId?: string;
  order: number;
  createdAt: string;
  updatedAt: string;
}

export interface ChecklistItem {
  id: string;
  title: string;
  completed: boolean;
  order: number;
  createdAt: string;
}

export interface Checklist {
  id: string;
  name: string;
  items: ChecklistItem[];
  order: number;
  createdAt: string;
  updatedAt: string;
}
