ZEN-MONEY — ЛАБОРАТОРНАЯ РАБОТА №8–9

СТРУКТУРА
task8-9/
  server/
    package.json
    server.js
    db.js
    transactionRoutes.js
    database.sqlite (создаётся автоматически при первом запуске)
  client/
    index.html
    style.css
    js/
      api.js
      ui.js
      app.js

ЗАПУСК BACKEND
1. Установить Node.js.
2. Открыть терминал в папке server.
3. Выполнить: npm install
4. Выполнить: npm start
5. Сервер будет доступен по адресу http://localhost:3001

ЗАПУСК FRONTEND
1. Открыть папку client в VS Code.
2. Запустить index.html через расширение Live Server.
3. Backend должен быть запущен отдельно.

API
GET    /categories
GET    /transactions
GET    /transactions?type=income
GET    /transactions?category_id=1
GET    /transactions?from=2026-01-01&to=2026-12-31
POST   /transactions
PUT    /transactions/:id
DELETE /transactions/:id

База данных SQLite и стартовые категории создаются автоматически при первом запуске сервера.
