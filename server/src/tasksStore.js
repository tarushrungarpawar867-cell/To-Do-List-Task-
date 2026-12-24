import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";

// Tasks are kept in a JSON file so they survive a server restart.
const dataDir = new URL("../data/", import.meta.url);
const dataFile = new URL("tasks.json", dataDir);

export function readTasks() {
  if (!existsSync(dataFile)) return [];
  return JSON.parse(readFileSync(dataFile, "utf8"));
}

export function writeTasks(tasks) {
  mkdirSync(dataDir, { recursive: true });
  writeFileSync(dataFile, JSON.stringify(tasks, null, 2) + "\n");
}
