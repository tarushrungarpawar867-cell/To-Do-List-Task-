import React from "react";
import { Category, CATEGORIES, CATEGORY_EMOJI, Filter, SortBy } from "../types";

interface Props {
  filter: Filter;
  onFilter: (f: Filter) => void;
  counts: Record<Filter, number>;
  search: string;
  onSearch: (s: string) => void;
  sortBy: SortBy;
  onSort: (s: SortBy) => void;
  category: Category | "All";
  onCategory: (c: Category | "All") => void;
}

const TABS: { key: Filter; label: string }[] = [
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
}: Props) {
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
          onChange={(e) => onSort(e.target.value as SortBy)}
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
