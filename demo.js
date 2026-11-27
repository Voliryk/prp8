// demo.js — демонстрація усіх функцій CRUD та агрегації у консолі
const mongoose = require("mongoose");
const connectDB = require("./db");
const Task = require("./models/Task");
const tc = require("./controllers/TaskController");

const short = t => ({
    _id: t._id.toString(),
    title: t.title,
    status: t.status,
    priority: t.priority,
    dueDate: t.dueDate ? t.dueDate.toISOString().slice(0, 10) : "-"
});

async function run() {
    await connectDB();
    await Task.deleteMany({}); // чистий старт для демонстрації

    console.log("\n=== 1. CREATE: createTask(data) ===");
    const t1 = await tc.createTask({ title: "  Вивчити Mongoose  ", description: "Схеми, моделі, валідація", priority: 5, dueDate: "2026-12-01" });
    const t2 = await tc.createTask({ title: "Підключити MongoDB Atlas", priority: 4, dueDate: "2026-11-28" });
    const t3 = await tc.createTask({ title: "Написати звіт ПЗ8", description: "Скріншоти + висновки", priority: 3 });
    const t4 = await tc.createTask({ title: "Оновити README", priority: 1, status: "completed" });
    [t1, t2, t3, t4].forEach(t => console.log("Створено:", JSON.stringify(short(t))));
    console.log(`(trim спрацював: "${t1.title}")`);

    console.log("\n--- Перевірка валідації схеми ---");
    for (const bad of [{ description: "без назви" }, { title: "Задача", priority: 9 }, { title: "Задача", status: "done" }]) {
        try { await tc.createTask(bad); }
        catch (e) { console.log("❌", Object.values(e.errors).map(x => x.message).join("; ")); }
    }

    console.log("\n=== 2. READ: getAllTasks() — від найновіших ===");
    console.table((await tc.getAllTasks()).map(short));

    console.log("=== 2. READ: getTaskById(id) ===");
    console.log(JSON.stringify(short(await tc.getTaskById(t2._id.toString()))));
    console.log("getTaskById('123') →", await tc.getTaskById("123"));

    console.log("\n=== 2. READ: getTasksByStatus('completed') ===");
    console.table((await tc.getTasksByStatus("completed")).map(short));

    console.log("=== 3. UPDATE: updateTask(id, { priority: 2, description }) ===");
    const upd = await tc.updateTask(t3._id, { priority: 2, description: "Скріншоти, консольний вивід, висновки" });
    console.log(JSON.stringify(short(upd)));
    console.log("description:", upd.description);

    console.log("\n=== 3. UPDATE: markAsCompleted(id) ===");
    const done = await tc.markAsCompleted(t1._id);
    console.log(`"${done.title}" → status: ${done.status}`);

    console.log("\n=== 4. DELETE: deleteTask(id) ===");
    const del = await tc.deleteTask(t2._id);
    console.log(`Видалено: "${del.title}"; повторний пошук → ${await tc.getTaskById(t2._id.toString())}`);

    console.log("\n=== 5. AGGREGATION: getTasksSummary() ===");
    const { summary, raw } = await tc.getTasksSummary();
    console.log("Результат $group:", JSON.stringify(raw));
    console.log("Підсумок:", summary);
    console.log(`Завершено: ${summary.completed}, не завершено: ${summary.pending}, усього: ${summary.total}`);

    await mongoose.disconnect();
    console.log("\n--- З'єднання закрито ---");
}

run().catch(async err => {
    console.error("❌ Помилка:", err.message);
    await mongoose.disconnect();
    process.exit(1);
});
