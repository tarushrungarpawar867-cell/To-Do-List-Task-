import React from "react";

export default function Footer({
  activeCount,
  completedCount,
  onClearCompleted,
}) {
  return (
    <footer className="footer">
      <span>
        {activeCount} {activeCount === 1 ? "task" : "tasks"} left
      </span>
      <span className="hint">Click a title to see details</span>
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
