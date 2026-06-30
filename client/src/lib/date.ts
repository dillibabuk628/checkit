export const toInputDateTime = (value?: string) => {
  if (!value) return "";
  const date = new Date(value);
  const offset = date.getTimezoneOffset();
  const local = new Date(date.getTime() - offset * 60_000);
  return local.toISOString().slice(0, 16);
};

export const fromInputDateTime = (value: string) => {
  if (!value) return undefined;
  return new Date(value).toISOString();
};

export const isToday = (value?: string) => {
  if (!value) return false;
  const date = new Date(value);
  const now = new Date();
  return date.toDateString() === now.toDateString();
};

export const isOverdue = (value?: string, completed = false) => {
  if (!value || completed) return false;
  return new Date(value).getTime() < Date.now();
};

export const formatDue = (value?: string) => {
  if (!value) return "No due date";
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit"
  }).format(new Date(value));
};

export const nextRecurringDate = (dueAt: string | undefined, recurrence: string, customIntervalDays?: number) => {
  if (!dueAt || recurrence === "none") return undefined;
  const next = new Date(dueAt);
  if (recurrence === "daily") next.setDate(next.getDate() + 1);
  if (recurrence === "weekly") next.setDate(next.getDate() + 7);
  if (recurrence === "custom") next.setDate(next.getDate() + Math.max(1, customIntervalDays ?? 1));
  return next.toISOString();
};
