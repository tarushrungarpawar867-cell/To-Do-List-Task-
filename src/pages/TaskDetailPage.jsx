import React from "react";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "react-router-dom";
import { getTask } from "../api/tasks";
import { CATEGORY_EMOJI, formatDueLabel } from "../taskUtils";

export default function TaskDetailPage() {
  const { id = "" } = useParams();
  const taskQuery = useQuery({
    queryKey: ["tasks", id],
    queryFn: () => getTask(id),
    retry: false,
  });
  const task = taskQuery.data;

  return (
    <main className="container">
      <section className="card page">
        <h1>Task details</h1>
        <p>Task id: {id}</p>
        {taskQuery.isPending ? (
          <p>Loading task...</p>
        ) : !task ? (
          <p role="alert">{taskQuery.error?.message}</p>
        ) : (
          <>
            <h2>{task.title}</h2>
            <p>Status: {task.completed ? "Done" : "Not done"}</p>
            <p>Priority: {task.priority}</p>
            <p>
              Category: {CATEGORY_EMOJI[task.category]} {task.category}
            </p>
            {task.dueDate && <p>Due: {formatDueLabel(task, Date.now())}</p>}
          </>
        )}
      </section>
    </main>
  );
}
