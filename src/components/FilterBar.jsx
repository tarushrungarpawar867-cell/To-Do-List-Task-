import React from "react";
import { CATEGORIES, CATEGORY_EMOJI } from "../taskUtils";

const TABS = [
  { key: "all", label: "All" },
  { key: "today", label: "Today" },
  { key: "upcoming", label: "Upcoming" },
  { key: "overdue", label: "Overdue" },
  { key: "completed", label: "Done" },
];

export default function FilterBar({
  filter,
  onFilter,
  counts,
  search,
  onSearch,
  sortBy,
  onSort,
  category,
  onCategory,
}) {
  return (
    <section className="filters">
      <div className="search-row">
        <div className="search">
          <span>🔍</span>
          <input
            placeholder="Search tasks..."
            value={search}
            onChange={(e) => onSearch(e.target.value)}
          />
        </div>
        <select
          className="select"
          value={sortBy}
          onChange={(e) => onSort(e.target.value)}
          aria-label="Sort tasks"
        >
          <option value="created">Sort: Newest</option>
          <option value="due">Sort: Due date</option>
          <option value="priority">Sort: Priority</option>
        </select>
      </div>

      <div className="tabs">
        {TABS.map((t) => (
          <button
            key={t.key}
            className={"tab" + (filter === t.key ? " active" : "")}
            onClick={() => onFilter(t.key)}
          >
            {t.label}
            <span
              className={
                "count" +
                (t.key === "overdue" && counts.overdue > 0 ? " danger" : "")
              }
            >
              {counts[t.key]}
            </span>
          </button>
        ))}
      </div>

      <div className="cats">
        <button
          className={"chip" + (category === "All" ? " chip-active" : "")}
          onClick={() => onCategory("All")}
        >
          All categories
        </button>
        {CATEGORIES.map((c) => (
          <button
            key={c}
            className={"chip" + (category === c ? " chip-active" : "")}
            onClick={() => onCategory(c)}
          >
            {CATEGORY_EMOJI[c]} {c}
          </button>
        ))}
      </div>
    </section>
  );
}
