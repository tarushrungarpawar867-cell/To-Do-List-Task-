import express from "express";
import cors from "cors";
import tasksRouter from "./tasksRouter.js";

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use("/tasks", tasksRouter);

app.listen(PORT, () => {
  console.log(`Hello from Node on port ${PORT}`);
});
