// db.js — підключення до MongoDB Atlas через Mongoose
require("dotenv").config({ quiet: true });
const mongoose = require("mongoose");

// Рядок підключення береться зі змінної середовища (файл .env)
const DB_URI = process.env.DB_URI;

async function connectDB() {
    if (!DB_URI) {
        throw new Error("Не задано змінну середовища DB_URI (див. .env.example)");
    }
    await mongoose.connect(DB_URI);
    const { host, name } = mongoose.connection;
    console.log(`✅ Підключено до MongoDB (host: ${host}, db: ${name})`);
}

module.exports = connectDB;
