import React from "react";

interface Props {
  activeCount: number;
  completedCount: number;
  onClearCompleted: () => void;
}

export default function Footer({
  activeCount,
  completedCount,
  onClearCompleted,
}: Props) {
  return (
    <footer className="footer">
      <span>
        {activeCount} {activeCount === 1 ? "task" : "tasks"} left
      </span>
      <span className="hint">Double-click a task to edit</span>
      <button
        className="link-btn"
        onClick={onClearCompleted}
        disabled={completedCount === 0}
      >
        Clear completed ({completedCount})
      </button>
    </footer>
  );
}
