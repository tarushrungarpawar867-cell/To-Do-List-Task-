export type Priority = "low" | "medium" | "high";
export type Category = "Personal" | "Work" | "Study" | "Health" | "Shopping";
export type Filter = "all" | "today" | "upcoming" | "overdue" | "completed";
export type SortBy = "created" | "due" | "priority";
export type DueStatus = "done" | "none" | "overdue" | "today" | "upcoming";

export interface Task {
  id: string;
  title: string;
  completed: boolean;
  priority: Priority;
  category: Category;
  dueDate: string; // YYYY-MM-DD or empty
  dueTime: string; // HH:mm or empty
  createdAt: number;
  completedAt?: number;
}

export type NewTask = Pick<
  Task,
  "title" | "priority" | "category" | "dueDate" | "dueTime"
>;

export const CATEGORIES: Category[] = [
  "Personal",
  "Work",
  "Study",
  "Health",
  "Shopping",
];

export const CATEGORY_EMOJI: Record<Category, string> = {
  Personal: "🏡",
  Work: "💼",
  Study: "📚",
  Health: "💪",
  Shopping: "🛍️",
};

export const PRIORITIES: Priority[] = ["low", "medium", "high"];
export const PRIORITY_RANK: Record<Priority, number> = {
  high: 0,
  medium: 1,
  low: 2,
};

function pad(n: number) {
  return n < 10 ? "0" + n : String(n);
}

export function toDateInput(d: Date) {
  return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
}

export function addDays(d: Date, n: number) {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
}

export function dueTimestamp(t: Task): number | null {
  if (!t.dueDate) return null;
  const time = t.dueTime || "23:59";
  const ts = new Date(t.dueDate + "T" + time).getTime();
  return isNaN(ts) ? null : ts;
}

export function getDueStatus(t: Task, now: number): DueStatus {
  if (t.completed) return "done";
  const ts = dueTimestamp(t);
  if (ts === null) return "none";
  if (ts < now) return "overdue";
  return t.dueDate === toDateInput(new Date(now)) ? "today" : "upcoming";
}

export function formatTime(time: string) {
  const parts = time.split(":");
  const d = new Date();
  d.setHours(Number(parts[0]), Number(parts[1]), 0, 0);
  return d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

export function formatDueLabel(t: Task, now: number) {
  if (!t.dueDate) return "";
  const today = new Date(now);
  let day: string;
  if (t.dueDate === toDateInput(today)) day = "Today";
  else if (t.dueDate === toDateInput(addDays(today, 1))) day = "Tomorrow";
  else if (t.dueDate === toDateInput(addDays(today, -1))) day = "Yesterday";
  else {
    day = new Date(t.dueDate + "T00:00").toLocaleDateString([], {
      weekday: "short",
      day: "numeric",
      month: "short",
    });
  }
  return t.dueTime ? day + ", " + formatTime(t.dueTime) : day;
}

export function formatRelative(t: Task, now: number) {
  const ts = dueTimestamp(t);
  if (ts === null) return "";
  const diff = ts - now;
  const mins = Math.round(Math.abs(diff) / 60000);
  if (mins < 1) return "due now";
  let text: string;
  if (mins < 60) {
    text = mins + "m";
  } else if (mins < 60 * 24) {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    text = m && h < 6 ? h + "h " + m + "m" : h + "h";
  } else {
    text = Math.round(mins / (60 * 24)) + "d";
  }
  return diff < 0 ? text + " overdue" : "in " + text;
}
