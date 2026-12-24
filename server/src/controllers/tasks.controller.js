import * as tasksService from "../services/tasks.service.js";

const hasTitle = (title) => typeof title === "string" && title.trim() !== "";

const notFound = (res) => res.status(404).json({ error: "Task not found" });

export async function list(req, res) {
  res.json(await tasksService.listTasks());
}

export async function getOne(req, res) {
  const task = await tasksService.getTask(req.params.id);
  if (!task) return notFound(res);
  res.json(task);
}

export async function create(req, res) {
  const { title } = req.body ?? {};
  if (!hasTitle(title)) {
    return res.status(400).json({ error: "Title is required" });
  }
  const task = await tasksService.createTask(title.trim());
  res.status(201).json(task);
}

export async function update(req, res) {
  const { title, done } = req.body ?? {};
  const changes = {};
  if (title !== undefined) {
    if (!hasTitle(title)) {
      return res.status(400).json({ error: "Title is required" });
    }
    changes.title = title.trim();
  }
  if (typeof done === "boolean") changes.done = done;

  const task = await tasksService.updateTask(req.params.id, changes);
  if (!task) return notFound(res);
  res.json(task);
}

export async function remove(req, res) {
  const deleted = await tasksService.deleteTask(req.params.id);
  if (!deleted) return notFound(res);
  res.status(204).end();
}
