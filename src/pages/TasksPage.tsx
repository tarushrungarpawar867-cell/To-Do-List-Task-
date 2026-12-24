import React, { useEffect, useMemo, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Header from "../components/Header";
import TaskForm from "../components/TaskForm";
import FilterBar from "../components/FilterBar";
import TaskList from "../components/TaskList";
import Footer from "../components/Footer";
import {
  createTask,
  deleteTask,
  getTasks,
  updateTask,
} from "../api/tasks";
import {
  Category,
  Filter,
  NewTask,
  PRIORITY_RANK,
  SortBy,
  Task,
  dueTimestamp,
  getDueStatus,
  toDateInput,
} from "../types";

interface Toast {
  id: string;
  text: string;
}

interface Props {
  theme: "light" | "dark";
  onToggleTheme: () => void;
}

export default function TasksPage({ theme, onToggleTheme }: Props) {
  const queryClient = useQueryClient();
  const tasksQuery = useQuery({ queryKey: ["tasks"], queryFn: getTasks });
  const tasks = useMemo(() => tasksQuery.data ?? [], [tasksQuery.data]);

  const invalidateTasks = () =>
    queryClient.invalidateQueries({ queryKey: ["tasks"] });

  const addMutation = useMutation({
    mutationFn: createTask,
    onSettled: invalidateTasks,
  });
  const updateMutation = useMutation({
    mutationFn: ({ id, changes }: { id: string; changes: Partial<Task> }) =>
      updateTask(id, changes),
    onSettled: invalidateTasks,
  });
  const deleteMutation = useMutation({
    mutationFn: deleteTask,
    onSettled: invalidateTasks,
  });
  const clearMutation = useMutation({
    mutationFn: (ids: string[]) => Promise.all(ids.map(deleteTask)),
    onSettled: invalidateTasks,
  });
  const saveFailed =
    addMutation.isError ||
    updateMutation.isError ||
    deleteMutation.isError ||
    clearMutation.isError;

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

  const addTask = (data: NewTask) => addMutation.mutate(data);

  const toggleTask = (id: string) => {
    const task = tasks.find((t) => t.id === id);
    if (!task) return;
    updateMutation.mutate({
      id,
      changes: {
        completed: !task.completed,
        completedAt: !task.completed ? Date.now() : null,
      },
    });
  };

  const removeTask = (id: string) => deleteMutation.mutateAsync(id);

  const editTask = (id: string, changes: Partial<Task>) =>
    updateMutation.mutate({ id, changes });

  const clearCompleted = () =>
    clearMutation.mutate(tasks.filter((t) => t.completed).map((t) => t.id));

  const completedCount = tasks.filter((t) => t.completed).length;
  const activeCount = tasks.length - completedCount;

  return (
    <>
      <main className="container">
        <Header
          total={tasks.length}
          completed={completedCount}
          now={now}
          theme={theme}
          onToggleTheme={onToggleTheme}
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
        {saveFailed && (
          <p className="notice error" role="alert">
            Could not save your change. Check that the server is running.
          </p>
        )}
        {tasksQuery.isPending ? (
          <p className="notice">Loading tasks...</p>
        ) : tasksQuery.isError && !tasksQuery.data ? (
          <p className="notice error" role="alert">
            Could not load tasks. Start the server with "npm run server".
          </p>
        ) : (
          <TaskList
            tasks={visibleTasks}
            now={now}
            onToggle={toggleTask}
            onDelete={removeTask}
            onEdit={editTask}
          />
        )}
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
    </>
  );
}
