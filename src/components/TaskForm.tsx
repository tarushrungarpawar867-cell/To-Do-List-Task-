import React from "react";
import { useForm } from "react-hook-form";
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

interface FormValues {
  title: string;
  dueDate: string;
  dueTime: string;
  priority: Priority;
  category: Category;
}

export default function TaskForm({ onAdd }: Props) {
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<FormValues>({
    defaultValues: {
      title: "",
      dueDate: "",
      dueTime: "",
      priority: "medium",
      category: "Personal",
    },
  });
  const dueDate = watch("dueDate");
  const dueTime = watch("dueTime");
  const priority = watch("priority");

  const submit = (values: FormValues) => {
    onAdd({
      title: values.title.trim(),
      priority: values.priority,
      category: values.category,
      dueDate:
        values.dueDate || (values.dueTime ? toDateInput(new Date()) : ""),
      dueTime: values.dueTime,
    });
    // keep the chosen priority and category for the next task
    reset({ ...values, title: "", dueDate: "", dueTime: "" });
  };

  const quick = (days: number) =>
    setValue("dueDate", toDateInput(addDays(new Date(), days)));

  return (
    <form className="card form" onSubmit={handleSubmit(submit)}>
      <div className="form-main">
        <input
          className="text-input"
          placeholder="What needs to get done?"
          aria-label="Task title"
          aria-invalid={!!errors.title}
          {...register("title", {
            validate: (value) => {
              if (!value.trim()) return "Please type a title";
              return (
                value.trim().length <= 100 || "Keep it under 100 characters"
              );
            },
          })}
        />
        <button className="btn-primary" type="submit">
          + Add
        </button>
      </div>
      {errors.title && (
        <p className="field-error" role="alert">
          {errors.title.message}
        </p>
      )}

      <div className="form-row">
        <label className="field">
          <span>📅</span>
          <input
            type="date"
            {...register("dueDate")}
          />
        </label>
        <label className="field">
          <span>⏰</span>
          <input
            type="time"
            {...register("dueTime")}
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
                setValue("dueDate", "");
                setValue("dueTime", "");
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
              onClick={() => setValue("priority", p)}
            >
              {p}
            </button>
          ))}
        </div>
        <select
          className="select"
          {...register("category")}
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
