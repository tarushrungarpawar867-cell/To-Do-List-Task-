import express from "express";
import cors from "cors";
import tasksRouter from "./tasksRouter.js";
import tasksApiRouter from "./routes/tasks.routes.js";

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use("/tasks", tasksRouter);
app.use("/api/v1/tasks", tasksApiRouter);

// Express 5 also sends errors thrown in async handlers here.
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "Something went wrong" });
});

app.listen(PORT, () => {
  console.log(`Hello from Node on port ${PORT}`);
});
