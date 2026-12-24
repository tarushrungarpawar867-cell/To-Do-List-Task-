import React from "react";
import { Link, Route, Routes } from "react-router-dom";
import TasksPage from "./pages/TasksPage";
import TaskDetailPage from "./pages/TaskDetailPage";
import NotFoundPage from "./pages/NotFoundPage";
import { useLocalStorage } from "./hooks/useLocalStorage";
import "./styles.css";

export default function App() {
  const [theme, setTheme] = useLocalStorage<"light" | "dark">(
    "aesthetic-todo-theme",
    "light"
  );
  const toggleTheme = () => setTheme(theme === "dark" ? "light" : "dark");

  return (
    <div className="app" data-theme={theme}>
      <div className="blob blob-1" />
      <div className="blob blob-2" />

      <nav className="nav">
        <Link to="/">🏠 Home</Link>
      </nav>

      <Routes>
        <Route
          path="/"
          element={<TasksPage theme={theme} onToggleTheme={toggleTheme} />}
        />
        <Route path="/tasks/:id" element={<TaskDetailPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </div>
  );
}
