import React, { useState } from "react";
import {
  Category,
  CATEGORIES,
  CATEGORY_EMOJI,
  Priority,
  PRIORITIES,
  Task,
  formatDueLabel,
  formatRelative,
  getDueStatus,
} from "../types";

interface Props {
  task: Task;
  now: number;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit: (id: string, patch: Partial<Task>) => void;
}

export default function TaskItem({
  task,
  now,
  onToggle,
  onDelete,
  onEdit,
}: Props) {
  const [editing, setEditing] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [title, setTitle] = useState(task.title);
  const [dueDate, setDueDate] = useState(task.dueDate);
  const [dueTime, setDueTime] = useState(task.dueTime);
  const [priority, setPriority] = useState<Priority>(task.priority);
  const [category, setCategory] = useState<Category>(task.category);

  const status = getDueStatus(task, now);
  const label = formatDueLabel(task, now);
  const showRel =
    !!task.dueDate &&
    !task.completed &&
    (!!task.dueTime || status === "overdue");
  const rel = showRel ? formatRelative(task, now) : "";

  const startEdit = () => {
    setTitle(task.title);
    setDueDate(task.dueDate);
    setDueTime(task.dueTime);
    setPriority(task.priority);
    setCategory(task.category);
    setEditing(true);
  };

  const save = () => {
    const text = title.trim();
    if (!text) return;
    onEdit(task.id, { title: text, dueDate, dueTime, priority, category });
    setEditing(false);
  };

  const remove = () => {
    setLeaving(true);
    window.setTimeout(() => onDelete(task.id), 220);
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") save();
    if (e.key === "Escape") setEditing(false);
  };

  if (editing) {
    return (
      <li className="task editing">
        <div className="edit-grid" onKeyDown={onKey}>
          <input
            className="text-input"
            value={title}
            autoFocus
            onChange={(e) => setTitle(e.target.value)}
          />
          <div className="edit-row">
            <label className="field">
              <span>📅</span>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </label>
            <label className="field">
              <span>⏰</span>
              <input
                type="time"
                value={dueTime}
                onChange={(e) => setDueTime(e.target.value)}
              />
            </label>
          </div>
          <div className="edit-row">
            <select
              className="select"
              value={priority}
              onChange={(e) => setPriority(e.target.value as Priority)}
            >
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {p} priority
                </option>
              ))}
            </select>
            <select
              className="select"
              value={category}
              onChange={(e) => setCategory(e.target.value as Category)}
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {CATEGORY_EMOJI[c]} {c}
                </option>
              ))}
            </select>
            <div className="edit-actions">
              <button className="btn-primary sm" onClick={save}>
                Save
              </button>
              <button
                className="btn-ghost sm"
                onClick={() => setEditing(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      </li>
    );
  }

  return (
    <li
      className={
        "task p-" +
        task.priority +
        (task.completed ? " done" : "") +
        (leaving ? " leaving" : "")
      }
    >
      <button
        className={"check" + (task.completed ? " checked" : "")}
        onClick={() => onToggle(task.id)}
        aria-label={task.completed ? "Mark as not done" : "Mark as done"}
      >
        {task.completed && (
          <svg
            viewBox="0 0 24 24"
            width="14"
            height="14"
            fill="none"
            stroke="#fff"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
        )}
      </button>

      <div className="task-body">
        <div
          className="task-title"
          onDoubleClick={startEdit}
          title="Double-click to edit"
        >
          {task.title}
        </div>
        <div className="task-meta">
          {label && <span className={"badge due-" + status}>📅 {label}</span>}
          {rel && <span className={"badge due-" + status}>⏱ {rel}</span>}
          <span className="badge cat">
            {CATEGORY_EMOJI[task.category]} {task.category}
          </span>
          <span className={"badge pr pr-" + task.priority}>
            {task.priority}
          </span>
        </div>
      </div>

      <div className="task-actions">
        <button
          className="icon-btn"
          onClick={startEdit}
          aria-label="Edit task"
          title="Edit"
        >
          ✏️
        </button>
        <button
          className="icon-btn"
          onClick={remove}
          aria-label="Delete task"
          title="Delete"
        >
          🗑️
        </button>
      </div>
    </li>
  );
}
