import { NewTask, Task } from "../types";

export const API_URL = process.env.REACT_APP_API_URL || "http://localhost:3001";

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(API_URL + path, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    throw new Error(
      res.status === 404 ? "Task not found" : "Request failed: " + res.status
    );
  }
  return res.json();
}

const taskPath = (id: string) => "/tasks/" + encodeURIComponent(id);

export const getTasks = () => request<Task[]>("/tasks");

export const getTask = (id: string) => request<Task>(taskPath(id));

export const createTask = (task: NewTask) =>
  request<Task>("/tasks", {
    method: "POST",
    body: JSON.stringify({ ...task, completed: false, createdAt: Date.now() }),
  });

export const updateTask = (id: string, changes: Partial<Task>) =>
  request<Task>(taskPath(id), {
    method: "PATCH",
    body: JSON.stringify(changes),
  });

export const deleteTask = (id: string) =>
  request<{}>(taskPath(id), { method: "DELETE" });
