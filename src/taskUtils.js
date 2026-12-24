export const CATEGORIES = ["Personal", "Work", "Study", "Health", "Shopping"];

export const CATEGORY_EMOJI = {
  Personal: "🏡",
  Work: "💼",
  Study: "📚",
  Health: "💪",
  Shopping: "🛍️",
};

export const PRIORITIES = ["low", "medium", "high"];
export const PRIORITY_RANK = {
  high: 0,
  medium: 1,
  low: 2,
};

function pad(n) {
  return n < 10 ? "0" + n : String(n);
}

export function toDateInput(d) {
  return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
}

export function addDays(d, n) {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
}

export function dueTimestamp(t) {
  if (!t.dueDate) return null;
  const time = t.dueTime || "23:59";
  const ts = new Date(t.dueDate + "T" + time).getTime();
  return isNaN(ts) ? null : ts;
}

export function getDueStatus(t, now) {
  if (t.completed) return "done";
  const ts = dueTimestamp(t);
  if (ts === null) return "none";
  if (ts < now) return "overdue";
  return t.dueDate === toDateInput(new Date(now)) ? "today" : "upcoming";
}

export function formatTime(time) {
  const parts = time.split(":");
  const d = new Date();
  d.setHours(Number(parts[0]), Number(parts[1]), 0, 0);
  return d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

export function formatDueLabel(t, now) {
  if (!t.dueDate) return "";
  const today = new Date(now);
  let day;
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

export function formatRelative(t, now) {
  const ts = dueTimestamp(t);
  if (ts === null) return "";
  const diff = ts - now;
  const mins = Math.round(Math.abs(diff) / 60000);
  if (mins < 1) return "due now";
  let text;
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
