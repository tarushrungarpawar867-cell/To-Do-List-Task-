import React from "react";
import TaskItem from "./TaskItem";

export default function TaskList({ tasks, now, onToggle, onDelete, onEdit }) {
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
