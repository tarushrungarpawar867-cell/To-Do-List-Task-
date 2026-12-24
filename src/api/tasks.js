export const API_URL = process.env.REACT_APP_API_URL || "http://localhost:4000";

async function request(path, options) {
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

const taskPath = (id) => "/tasks/" + encodeURIComponent(id);

export const getTasks = () => request("/tasks");

export const getTask = (id) => request(taskPath(id));

export const createTask = (title, details = {}) =>
  request("/tasks", {
    method: "POST",
    body: JSON.stringify({
      priority: "medium",
      category: "Personal",
      dueDate: "",
      dueTime: "",
      ...details,
      title,
      completed: false,
      createdAt: Date.now(),
    }),
  });

export const updateTask = (id, changes) =>
  request(taskPath(id), {
    method: "PATCH",
    body: JSON.stringify(changes),
  });

export const deleteTask = (id) => request(taskPath(id), { method: "DELETE" });
