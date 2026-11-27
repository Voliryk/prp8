// server.js — REST API для справ (Express + Mongoose)
const path = require("path");
const express = require("express");
const connectDB = require("./db");
const tc = require("./controllers/TaskController");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// Обгортка для async-обробників: помилки валідації -> 400, інші -> 500
const wrap = fn => (req, res) =>
    fn(req, res).catch(err => {
        if (err.name === "ValidationError") {
            return res.status(400).json({ error: Object.values(err.errors).map(e => e.message).join("; ") });
        }
        res.status(500).json({ error: err.message });
    });

// READ: усі справи або фільтр ?status=completed
app.get("/api/tasks", wrap(async (req, res) => {
    const tasks = req.query.status ? await tc.getTasksByStatus(req.query.status) : await tc.getAllTasks();
    res.json(tasks);
}));

// AGGREGATION: підсумок за статусами
app.get("/api/tasks/summary", wrap(async (req, res) => {
    res.json((await tc.getTasksSummary()).summary);
}));

// READ: одна справа
app.get("/api/tasks/:id", wrap(async (req, res) => {
    const task = await tc.getTaskById(req.params.id);
    if (!task) return res.status(404).json({ error: "Справу не знайдено" });
    res.json(task);
}));

// CREATE
app.post("/api/tasks", wrap(async (req, res) => {
    res.status(201).json(await tc.createTask(req.body));
}));

// UPDATE
app.put("/api/tasks/:id", wrap(async (req, res) => {
    const task = await tc.updateTask(req.params.id, req.body);
    if (!task) return res.status(404).json({ error: "Справу не знайдено" });
    res.json(task);
}));

// UPDATE: швидке завершення
app.patch("/api/tasks/:id/complete", wrap(async (req, res) => {
    const task = await tc.markAsCompleted(req.params.id);
    if (!task) return res.status(404).json({ error: "Справу не знайдено" });
    res.json(task);
}));

// DELETE
app.delete("/api/tasks/:id", wrap(async (req, res) => {
    const task = await tc.deleteTask(req.params.id);
    if (!task) return res.status(404).json({ error: "Справу не знайдено" });
    res.json({ message: "Справу видалено", task });
}));

connectDB()
    .then(() => app.listen(PORT, () => console.log(`🚀 Сервер: http://localhost:${PORT}`)))
    .catch(err => {
        console.error("❌ Помилка підключення:", err.message);
        process.exit(1);
    });
