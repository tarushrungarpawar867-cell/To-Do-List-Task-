import React, { useEffect, useMemo, useRef, useState } from "react";
import Header from "./components/Header";
import TaskForm from "./components/TaskForm";
import FilterBar from "./components/FilterBar";
import TaskList from "./components/TaskList";
import Footer from "./components/Footer";
import { useLocalStorage } from "./hooks/useLocalStorage";
import {
  Category,
  Filter,
  NewTask,
  PRIORITY_RANK,
  SortBy,
  Task,
  addDays,
  dueTimestamp,
  getDueStatus,
  toDateInput,
} from "./types";
import "./styles.css";

function makeId() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

function seedTasks(): Task[] {
  const base = Date.now();
  const day = (n: number) => toDateInput(addDays(new Date(), n));
  return [
    {
      id: "s1",
      title: "Plan the week ahead",
      completed: false,
      priority: "high",
      category: "Work",
      dueDate: day(0),
      dueTime: "20:00",
      createdAt: base - 5000,
    },
    {
      id: "s2",
      title: "Morning walk and stretch",
      completed: true,
      priority: "low",
      category: "Health",
      dueDate: day(0),
      dueTime: "07:00",
      createdAt: base - 4000,
      completedAt: base - 3000,
    },
    {
      id: "s3",
      title: "Finish the React project",
      completed: false,
      priority: "medium",
      category: "Study",
      dueDate: day(2),
      dueTime: "17:30",
      createdAt: base - 3000,
    },
    {
      id: "s4",
      title: "Buy groceries",
      completed: false,
      priority: "low",
      category: "Shopping",
      dueDate: day(1),
      dueTime: "",
      createdAt: base - 2000,
    },
    {
      id: "s5",
      title: "Call mom",
      completed: false,
      priority: "medium",
      category: "Personal",
      dueDate: "",
      dueTime: "",
      createdAt: base - 1000,
    },
  ];
}

interface Toast {
  id: string;
  text: string;
}

export default function App() {
  const [tasks, setTasks] = useLocalStorage<Task[]>(
    "aesthetic-todo-v2",
    seedTasks()
  );
  const [theme, setTheme] = useLocalStorage<"light" | "dark">(
    "aesthetic-todo-theme",
    "light"
  );
  const [filter, setFilter] = useState<Filter>("all");
  const [sortBy, setSortBy] = useState<SortBy>("due");
  const [category, setCategory] = useState<Category | "All">("All");
  const [search, setSearch] = useState("");
  const [now, setNow] = useState(Date.now());
  const [toasts, setToasts] = useState<Toast[]>([]);
  const prevNow = useRef(now);

  // live clock - ticks every 15 seconds
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 15000);
    return () => window.clearInterval(id);
  }, []);

  // in-app reminders when a timed task becomes due
  useEffect(() => {
    const prev = prevNow.current;
    prevNow.current = now;
    const due = tasks.filter((t) => {
      if (t.completed || !t.dueTime) return false;
      const ts = dueTimestamp(t);
      return ts !== null && ts > prev && ts <= now;
    });
    if (due.length === 0) return;
    const fresh = due.map((t) => ({ id: t.id + "-" + now, text: t.title }));
    setToasts((cur) => [...cur, ...fresh]);
    fresh.forEach((f) =>
      window.setTimeout(
        () => setToasts((cur) => cur.filter((x) => x.id !== f.id)),
        8000
      )
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [now]);

  const todayStr = toDateInput(new Date(now));

  const matchesFilter = (t: Task, f: Filter) => {
    const status = getDueStatus(t, now);
    switch (f) {
      case "today":
        return !t.completed && t.dueDate === todayStr;
      case "upcoming":
        return status === "upcoming";
      case "overdue":
        return status === "overdue";
      case "completed":
        return t.completed;
      default:
        return true;
    }
  };

  const counts = useMemo(() => {
    const c: Record<Filter, number> = {
      all: 0,
      today: 0,
      upcoming: 0,
      overdue: 0,
      completed: 0,
    };
    (Object.keys(c) as Filter[]).forEach((f) => {
      c[f] = tasks.filter((t) => matchesFilter(t, f)).length;
    });
    return c;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tasks, now]);

  const visibleTasks = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = tasks.filter(
      (t) =>
        matchesFilter(t, filter) &&
        (category === "All" || t.category === category) &&
        (!q || t.title.toLowerCase().includes(q))
    );
    return list.sort((a, b) => {
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      if (sortBy === "priority") {
        const d = PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
        if (d !== 0) return d;
      }
      if (sortBy === "due" || sortBy === "priority") {
        const ta = dueTimestamp(a);
        const tb = dueTimestamp(b);
        if (ta !== tb) {
          if (ta === null) return 1;
          if (tb === null) return -1;
          return ta - tb;
        }
      }
      return b.createdAt - a.createdAt;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tasks, filter, category, search, sortBy, now]);

  const addTask = (data: NewTask) =>
    setTasks((cur) => [
      { ...data, id: makeId(), completed: false, createdAt: Date.now() },
      ...cur,
    ]);

  const toggleTask = (id: string) =>
    setTasks((cur) =>
      cur.map((t) =>
        t.id === id
          ? {
              ...t,
              completed: !t.completed,
              completedAt: !t.completed ? Date.now() : undefined,
            }
          : t
      )
    );

  const deleteTask = (id: string) =>
    setTasks((cur) => cur.filter((t) => t.id !== id));

  const editTask = (id: string, patch: Partial<Task>) =>
    setTasks((cur) => cur.map((t) => (t.id === id ? { ...t, ...patch } : t)));

  const clearCompleted = () =>
    setTasks((cur) => cur.filter((t) => !t.completed));

  const completedCount = tasks.filter((t) => t.completed).length;
  const activeCount = tasks.length - completedCount;

  return (
    <div className="app" data-theme={theme}>
      <div className="blob blob-1" />
      <div className="blob blob-2" />

      <main className="container">
        <Header
          total={tasks.length}
          completed={completedCount}
          now={now}
          theme={theme}
          onToggleTheme={() => setTheme(theme === "dark" ? "light" : "dark")}
        />
        <TaskForm onAdd={addTask} />
        <FilterBar
          filter={filter}
          onFilter={setFilter}
          counts={counts}
          search={search}
          onSearch={setSearch}
          sortBy={sortBy}
          onSort={setSortBy}
          category={category}
          onCategory={setCategory}
        />
        <TaskList
          tasks={visibleTasks}
          now={now}
          onToggle={toggleTask}
          onDelete={deleteTask}
          onEdit={editTask}
        />
        <Footer
          activeCount={activeCount}
          completedCount={completedCount}
          onClearCompleted={clearCompleted}
        />
      </main>

      <div className="toasts">
        {toasts.map((t) => (
          <div className="toast" key={t.id}>
            <span className="toast-icon">⏰</span>
            <div>
              <strong>Task due now</strong>
              <span>{t.text}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
