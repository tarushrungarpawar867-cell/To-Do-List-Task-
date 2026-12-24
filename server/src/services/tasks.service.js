import { randomUUID } from "node:crypto";

// Kept in memory, so the list empties when the server restarts.
const tasks = [];

export async function listTasks() {
  return tasks;
}

export async function getTask(id) {
  return tasks.find((task) => task.id === id);
}

export async function createTask(title) {
  const task = {
    id: randomUUID(),
    title,
    done: false,
    createdAt: new Date().toISOString(),
  };
  tasks.push(task);
  return task;
}

export async function updateTask(id, changes) {
  const task = await getTask(id);
  if (!task) return undefined;
  Object.assign(task, changes);
  return task;
}

export async function deleteTask(id) {
  const index = tasks.findIndex((task) => task.id === id);
  if (index === -1) return false;
  tasks.splice(index, 1);
  return true;
}
