# ПЗ 8. CRUD та агрегація (Mongoose, MongoDB Atlas)

Практична робота з дисципліни «Прикладне програмування» (КН 3/2).
Схема Mongoose для сутності `Task`, повний набір CRUD-операцій, агрегація `$group`
та REST API на Express з веб-інтерфейсом.

## Структура

```
models/Task.js            # схема Task (title, description, status, priority, dueDate + timestamps)
controllers/TaskController.js  # createTask, getAllTasks, getTaskById, getTasksByStatus,
                               # updateTask, markAsCompleted, deleteTask, getTasksSummary
db.js                     # підключення до MongoDB Atlas через DB_URI
server.js                 # REST API (Express)
public/index.html         # веб-інтерфейс
demo.js                   # демонстрація всіх функцій у консолі
```

## Налаштування

```bash
npm install
cp .env.example .env      # вкажіть свій рядок підключення MongoDB Atlas у DB_URI
node demo.js              # консольна демонстрація CRUD + getTasksSummary
node server.js            # запуск API та сторінки http://localhost:3000
```

## API

| Метод | Маршрут | Дія |
|-------|---------|-----|
| GET | `/api/tasks` | усі справи (або `?status=completed`) |
| GET | `/api/tasks/summary` | агрегація за статусами (`$group`, `$sum`) |
| GET | `/api/tasks/:id` | одна справа |
| POST | `/api/tasks` | створення |
| PUT | `/api/tasks/:id` | оновлення |
| PATCH | `/api/tasks/:id/complete` | швидке завершення |
| DELETE | `/api/tasks/:id` | видалення |
