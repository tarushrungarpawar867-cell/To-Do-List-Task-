import React from "react";

interface Props {
  total: number;
  completed: number;
  now: number;
  theme: "light" | "dark";
  onToggleTheme: () => void;
}

function greeting(h: number) {
  if (h < 5) return "Burning the midnight oil";
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  if (h < 21) return "Good evening";
  return "Good night";
}

export default function Header({
  total,
  completed,
  now,
  theme,
  onToggleTheme,
}: Props) {
  const d = new Date(now);
  const pct = total === 0 ? 0 : Math.round((completed / total) * 100);
  const R = 28;
  const C = 2 * Math.PI * R;
  const left = total - completed;

  return (
    <header className="hero">
      <div className="hero-top">
        <div>
          <p className="greeting">{greeting(d.getHours())} 👋</p>
          <h1 className="hero-title">My Tasks</h1>
          <p className="hero-date">
            {d.toLocaleDateString([], {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </p>
        </div>
        <div className="hero-side">
          <button
            className="theme-btn"
            onClick={onToggleTheme}
            aria-label="Toggle dark mode"
            title="Toggle dark mode"
          >
            {theme === "dark" ? "☀️" : "🌙"}
          </button>
          <div className="clock">
            {d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
          </div>
        </div>
      </div>

      <div className="hero-progress">
        <div className="ring">
          <svg width="68" height="68" viewBox="0 0 68 68">
            <circle className="ring-bg" cx="34" cy="34" r={R} />
            <circle
              className="ring-fg"
              cx="34"
              cy="34"
              r={R}
              strokeDasharray={C}
              strokeDashoffset={C - (pct / 100) * C}
              transform="rotate(-90 34 34)"
            />
          </svg>
          <span className="ring-text">{pct}%</span>
        </div>
        <div className="progress-copy">
          <strong>
            {total === 0
              ? "No tasks yet"
              : left === 0
              ? "All done — great job! 🎉"
              : left + (left === 1 ? " task left" : " tasks left")}
          </strong>
          <span>
            {completed} of {total} completed
          </span>
        </div>
      </div>
    </header>
  );
}
