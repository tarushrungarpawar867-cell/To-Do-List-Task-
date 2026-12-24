import { randomUUID } from "node:crypto";
import { Router } from "express";
import { readTasks, writeTasks } from "./tasksStore.js";

const FIELDS = [
  "title",
  "completed",
  "completedAt",
  "priority",
  "category",
  "dueDate",
  "dueTime",
  "createdAt",
];

// Copy only the fields a task may have, so a request cannot change the id.
const pick = (body = {}) =>
  Object.fromEntries(
    FIELDS.filter((key) => key in body).map((key) => [key, body[key]])
  );

const hasTitle = (title) => typeof title === "string" && title.trim() !== "";

const router = Router();

router.get("/", (req, res) => {
  res.json(readTasks());
});

router.get("/:id", (req, res) => {
  const task = readTasks().find((t) => t.id === req.params.id);
  if (!task) return res.status(404).json({ error: "Task not found" });
  res.json(task);
});

router.post("/", (req, res) => {
  const data = pick(req.body);
  if (!hasTitle(data.title)) {
    return res.status(400).json({ error: "Title is required" });
  }
  const task = { ...data, id: randomUUID() };
  writeTasks([...readTasks(), task]);
  res.status(201).json(task);
});

router.patch("/:id", (req, res) => {
  const changes = pick(req.body);
  if ("title" in changes && !hasTitle(changes.title)) {
    return res.status(400).json({ error: "Title is required" });
  }
  const tasks = readTasks();
  const index = tasks.findIndex((t) => t.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: "Task not found" });
  tasks[index] = { ...tasks[index], ...changes };
  writeTasks(tasks);
  res.json(tasks[index]);
});

router.delete("/:id", (req, res) => {
  const tasks = readTasks();
  const remaining = tasks.filter((t) => t.id !== req.params.id);
  if (remaining.length === tasks.length) {
    return res.status(404).json({ error: "Task not found" });
  }
  writeTasks(remaining);
  res.json({});
});

export default router;
