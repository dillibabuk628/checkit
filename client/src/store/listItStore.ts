import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Checklist, ChecklistItem, Recurrence, SortMode, Tag, Task, TaskFilter, ThemeMode, UserProfile } from "../types";
import { nextRecurringDate } from "../lib/date";

const id = () => crypto.randomUUID();
const now = () => new Date().toISOString();

interface TaskDraft {
  title: string;
  description: string;
  dueAt?: string;
  reminderAt?: string;
  recurrence: Recurrence;
  customIntervalDays?: number;
  tagId?: string;
}

interface ChecklistDraft {
  name: string;
  items: string[];
}

interface ListItState {
  profile: UserProfile;
  theme: ThemeMode;
  tasks: Task[];
  checklists: Checklist[];
  tags: Tag[];
  search: string;
  taskFilter: TaskFilter;
  sortMode: SortMode;
  syncStatus: "local" | "syncing" | "synced";
  deletedTask?: Task;
  toast?: string;
  setTheme: (theme: ThemeMode) => void;
  signIn: (email: string) => void;
  signOut: () => void;
  setSearch: (search: string) => void;
  setTaskFilter: (filter: TaskFilter) => void;
  setSortMode: (sortMode: SortMode) => void;
  addTag: (name: string) => void;
  addTask: (draft: TaskDraft) => void;
  updateTask: (taskId: string, draft: Partial<TaskDraft>) => void;
  toggleTask: (taskId: string) => void;
  deleteTask: (taskId: string) => void;
  undoDeleteTask: () => void;
  reorderTask: (taskId: string, targetId: string) => void;
  addChecklist: (draft: ChecklistDraft) => void;
  addChecklistItem: (checklistId: string, title: string) => void;
  toggleChecklistItem: (checklistId: string, itemId: string) => void;
  removeChecklistItem: (checklistId: string, itemId: string) => void;
  resetChecklist: (checklistId: string) => void;
  duplicateChecklist: (checklistId: string) => void;
  reorderChecklistItem: (checklistId: string, itemId: string, targetId: string) => void;
  toggleDailyDigest: () => void;
  simulateSync: () => void;
  clearToast: () => void;
}

const seedTags: Tag[] = [
  { id: "tag-work", name: "Work", color: "#2563eb" },
  { id: "tag-home", name: "Home", color: "#0f766e" },
  { id: "tag-errands", name: "Errands", color: "#b45309" }
];

export const useListItStore = create<ListItState>()(
  persist(
    (set, get) => ({
      profile: { mode: "guest", dailyDigest: false },
      theme: "light",
      tags: seedTags,
      tasks: [],
      checklists: [],
      search: "",
      taskFilter: "all",
      sortMode: "manual",
      syncStatus: "local",
      setTheme: (theme) => set({ theme }),
      signIn: (email) =>
        set({
          profile: { mode: "registered", email, dailyDigest: get().profile.dailyDigest },
          syncStatus: "synced",
          toast: "Local data migrated to your account."
        }),
      signOut: () => set({ profile: { mode: "guest", dailyDigest: false }, syncStatus: "local" }),
      setSearch: (search) => set({ search }),
      setTaskFilter: (taskFilter) => set({ taskFilter }),
      setSortMode: (sortMode) => set({ sortMode }),
      addTag: (name) =>
        set((state) => ({
          tags: [...state.tags, { id: id(), name, color: ["#7c3aed", "#dc2626", "#16a34a", "#0891b2"][state.tags.length % 4] }]
        })),
      addTask: (draft) =>
        set((state) => ({
          tasks: [
            {
              id: id(),
              title: draft.title.trim(),
              description: draft.description.trim(),
              dueAt: draft.dueAt,
              reminderAt: draft.reminderAt,
              completed: false,
              recurrence: draft.recurrence,
              customIntervalDays: draft.customIntervalDays,
              tagId: draft.tagId,
              order: state.tasks.length,
              createdAt: now(),
              updatedAt: now()
            },
            ...state.tasks
          ],
          toast: draft.reminderAt ? "Task saved and reminder scheduled." : "Task saved."
        })),
      updateTask: (taskId, draft) =>
        set((state) => ({
          tasks: state.tasks.map((task) => (task.id === taskId ? { ...task, ...draft, updatedAt: now() } : task))
        })),
      toggleTask: (taskId) =>
        set((state) => {
          const nextTasks = [...state.tasks];
          const task = nextTasks.find((item) => item.id === taskId);
          if (!task) return state;
          task.completed = !task.completed;
          task.updatedAt = now();
          const nextDueAt = task.completed ? nextRecurringDate(task.dueAt, task.recurrence, task.customIntervalDays) : undefined;
          if (nextDueAt) {
            nextTasks.push({
              ...task,
              id: id(),
              completed: false,
              dueAt: nextDueAt,
              reminderAt: nextDueAt,
              order: nextTasks.length,
              createdAt: now(),
              updatedAt: now()
            });
          }
          return { tasks: nextTasks, toast: nextDueAt ? "Recurring task generated for the next interval." : undefined };
        }),
      deleteTask: (taskId) =>
        set((state) => {
          const task = state.tasks.find((item) => item.id === taskId);
          return { tasks: state.tasks.filter((item) => item.id !== taskId), deletedTask: task, toast: "Task deleted. Undo available for 5 seconds." };
        }),
      undoDeleteTask: () =>
        set((state) => ({
          tasks: state.deletedTask ? [state.deletedTask, ...state.tasks] : state.tasks,
          deletedTask: undefined,
          toast: state.deletedTask ? "Task restored." : undefined
        })),
      reorderTask: (taskId, targetId) =>
        set((state) => ({ tasks: reorder(state.tasks, taskId, targetId).map((task, order) => ({ ...task, order })) })),
      addChecklist: (draft) =>
        set((state) => ({
          checklists: [
            {
              id: id(),
              name: draft.name.trim(),
              items: draft.items.filter(Boolean).map((title, order) => ({ id: id(), title: title.trim(), completed: false, order, createdAt: now() })),
              order: state.checklists.length,
              createdAt: now(),
              updatedAt: now()
            },
            ...state.checklists
          ],
          toast: "Checklist created."
        })),
      addChecklistItem: (checklistId, title) =>
        set((state) => ({
          checklists: state.checklists.map((list) =>
            list.id === checklistId
              ? { ...list, items: [...list.items, { id: id(), title: title.trim(), completed: false, order: list.items.length, createdAt: now() }], updatedAt: now() }
              : list
          )
        })),
      toggleChecklistItem: (checklistId, itemId) =>
        set((state) => ({
          checklists: state.checklists.map((list) => {
            if (list.id !== checklistId) return list;
            const items = list.items
              .map((item) => (item.id === itemId ? { ...item, completed: !item.completed } : item))
              .sort((a, b) => Number(a.completed) - Number(b.completed) || a.order - b.order)
              .map((item, order) => ({ ...item, order }));
            return { ...list, items, updatedAt: now() };
          })
        })),
      removeChecklistItem: (checklistId, itemId) =>
        set((state) => ({
          checklists: state.checklists.map((list) =>
            list.id === checklistId ? { ...list, items: list.items.filter((item) => item.id !== itemId), updatedAt: now() } : list
          )
        })),
      resetChecklist: (checklistId) =>
        set((state) => ({
          checklists: state.checklists.map((list) =>
            list.id === checklistId ? { ...list, items: list.items.map((item) => ({ ...item, completed: false })), updatedAt: now() } : list
          ),
          toast: "Checklist reset."
        })),
      duplicateChecklist: (checklistId) =>
        set((state) => {
          const source = state.checklists.find((list) => list.id === checklistId);
          if (!source) return state;
          return {
            checklists: [
              {
                ...source,
                id: id(),
                name: `${source.name} copy`,
                items: source.items.map((item, order) => ({ ...item, id: id(), completed: false, order })),
                createdAt: now(),
                updatedAt: now()
              },
              ...state.checklists
            ],
            toast: "Checklist duplicated."
          };
        }),
      reorderChecklistItem: (checklistId, itemId, targetId) =>
        set((state) => ({
          checklists: state.checklists.map((list) =>
            list.id === checklistId ? { ...list, items: reorder(list.items, itemId, targetId).map((item, order) => ({ ...item, order })) } : list
          )
        })),
      toggleDailyDigest: () => set((state) => ({ profile: { ...state.profile, dailyDigest: !state.profile.dailyDigest } })),
      simulateSync: () => {
        if (get().profile.mode === "guest") return set({ toast: "Guest data is stored locally only." });
        set({ syncStatus: "syncing" });
        window.setTimeout(() => set({ syncStatus: "synced", toast: "Sync complete." }), 700);
      },
      clearToast: () => set({ toast: undefined, deletedTask: undefined })
    }),
    { name: "listit-state" }
  )
);

const reorder = <T extends { id: string }>(items: T[], itemId: string, targetId: string) => {
  const next = [...items];
  const from = next.findIndex((item) => item.id === itemId);
  const to = next.findIndex((item) => item.id === targetId);
  if (from < 0 || to < 0 || from === to) return next;
  const [moved] = next.splice(from, 1);
  next.splice(to, 0, moved);
  return next;
};
