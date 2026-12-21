import React from "react";
import TaskItem from "./TaskItem";
import { Task } from "../types";

interface Props {
  tasks: Task[];
  now: number;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit: (id: string, patch: Partial<Task>) => void;
}

export default function TaskList({
  tasks,
  now,
  onToggle,
  onDelete,
  onEdit,
}: Props) {
  if (tasks.length === 0) {
    return (
      <div className="empty">
        <div className="empty-emoji">✨</div>
        <h3>Nothing here</h3>
        <p>Add a task above or change your filters.</p>
      </div>
    );
  }

  return (
    <ul className="task-list">
      {tasks.map((t) => (
        <TaskItem
          key={t.id}
          task={t}
          now={now}
          onToggle={onToggle}
          onDelete={onDelete}
          onEdit={onEdit}
        />
      ))}
    </ul>
  );
}
