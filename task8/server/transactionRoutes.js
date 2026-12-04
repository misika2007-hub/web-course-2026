module.exports = function registerTransactionRoutes(app, db) {

function validateTransaction(data) {
    const amount = Number(data.amount);
    const categoryId = Number(data.category_id);
    const date = String(data.date || '');

    if (!Number.isFinite(amount) || amount <= 0) {
        return 'Сумма должна быть больше нуля';
    }

    if (!Number.isInteger(categoryId) || categoryId <= 0) {
        return 'Выберите корректную категорию';
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date))) {
        return 'Укажите корректную дату';
    }

    const category = db.prepare('SELECT id FROM categories WHERE id = ?').get(categoryId);
    if (!category) return 'Категория не найдена';

    return null;
}

app.post('/transactions', (req, res) => {
    try {
        const error = validateTransaction(req.body);
        if (error) return res.status(400).json({ error });

        const { amount, category_id, date, comment } = req.body;
        const result = db.prepare(`
            INSERT INTO transactions (amount, category_id, date, comment)
            VALUES (?, ?, ?, ?)
        `).run(Number(amount), Number(category_id), date, String(comment || '').trim());

        const created = db.prepare(`
            SELECT t.*, c.name AS category_name, c.type AS type
            FROM transactions t JOIN categories c ON c.id = t.category_id
            WHERE t.id = ?
        `).get(result.lastInsertRowid);

        res.status(201).json(created);
    } catch (error) {
        res.status(500).json({ error: 'Не удалось создать операцию' });
    }
});

app.put('/transactions/:id', (req, res) => {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({ error: 'Некорректный ID операции' });
        }

        const existing = db.prepare('SELECT id FROM transactions WHERE id = ?').get(id);
        if (!existing) return res.status(404).json({ error: 'Операция не найдена' });

        const error = validateTransaction(req.body);
        if (error) return res.status(400).json({ error });

        const { amount, category_id, date, comment } = req.body;
        db.prepare(`
            UPDATE transactions
            SET amount = ?, category_id = ?, date = ?, comment = ?
            WHERE id = ?
        `).run(Number(amount), Number(category_id), date, String(comment || '').trim(), id);

        const updated = db.prepare(`
            SELECT t.*, c.name AS category_name, c.type AS type
            FROM transactions t JOIN categories c ON c.id = t.category_id
            WHERE t.id = ?
        `).get(id);

        res.json(updated);
    } catch (error) {
        res.status(500).json({ error: 'Не удалось обновить операцию' });
    }
});

app.delete('/transactions/:id', (req, res) => {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({ error: 'Некорректный ID операции' });
        }

        const result = db.prepare('DELETE FROM transactions WHERE id = ?').run(id);
        if (result.changes === 0) {
            return res.status(404).json({ error: 'Операция не найдена' });
        }

        res.json({ message: 'Операция удалена' });
    } catch (error) {
        res.status(500).json({ error: 'Не удалось удалить операцию' });
    }
});

};
