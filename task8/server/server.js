const express = require('express');
const cors = require('cors');
const db = require('./db');
const registerTransactionRoutes = require('./transactionRoutes');

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

// Категории

app.get('/categories', (req, res) => {
    try {
        const categories = db.prepare('SELECT * FROM categories ORDER BY type, name').all();
        res.json(categories);
    } catch (error) {
        res.status(500).json({ error: 'Не удалось получить категории' });
    }
});

registerTransactionRoutes(app, db);

// Ошибки и запуск

app.use((req, res) => {
    res.status(404).json({ error: 'Маршрут не найден' });
});

app.use((error, req, res, next) => {
    res.status(500).json({ error: 'Внутренняя ошибка сервера' });
});

app.listen(PORT, () => {
    console.log(`Zen-Money server started: http://localhost:${PORT}`);
});
