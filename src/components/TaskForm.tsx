import React, { useState } from "react";
import {
  Category,
  CATEGORIES,
  CATEGORY_EMOJI,
  NewTask,
  Priority,
  PRIORITIES,
  addDays,
  toDateInput,
} from "../types";

interface Props {
  onAdd: (task: NewTask) => void;
}

export default function TaskForm({ onAdd }: Props) {
  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [dueTime, setDueTime] = useState("");
  const [priority, setPriority] = useState<Priority>("medium");
  const [category, setCategory] = useState<Category>("Personal");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const text = title.trim();
    if (!text) return;
    onAdd({
      title: text,
      priority,
      category,
      dueDate: dueDate || (dueTime ? toDateInput(new Date()) : ""),
      dueTime,
    });
    setTitle("");
    setDueDate("");
    setDueTime("");
  };

  const quick = (days: number) =>
    setDueDate(toDateInput(addDays(new Date(), days)));

  return (
    <form className="card form" onSubmit={submit}>
      <div className="form-main">
        <input
          className="text-input"
          placeholder="What needs to get done?"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <button className="btn-primary" type="submit" disabled={!title.trim()}>
          + Add
        </button>
      </div>

      <div className="form-row">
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
        <div className="quick">
          <button type="button" className="chip" onClick={() => quick(0)}>
            Today
          </button>
          <button type="button" className="chip" onClick={() => quick(1)}>
            Tomorrow
          </button>
          <button type="button" className="chip" onClick={() => quick(7)}>
            Next week
          </button>
          {(dueDate || dueTime) && (
            <button
              type="button"
              className="chip chip-ghost"
              onClick={() => {
                setDueDate("");
                setDueTime("");
              }}
            >
              Clear
            </button>
          )}
        </div>
      </div>

      <div className="form-row">
        <div className="segmented">
          {PRIORITIES.map((p) => (
            <button
              key={p}
              type="button"
              className={"seg seg-" + p + (priority === p ? " active" : "")}
              onClick={() => setPriority(p)}
            >
              {p}
            </button>
          ))}
        </div>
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
      </div>
    </form>
  );
}
