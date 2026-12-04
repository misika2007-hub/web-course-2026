export function formatMoney(value) {
    return new Intl.NumberFormat('ru-RU', {
        style: 'currency',
        currency: 'RUB',
        maximumFractionDigits: 2
    }).format(value);
}

export function formatDate(value) {
    return new Date(`${value}T00:00:00`).toLocaleDateString('ru-RU');
}

export function renderCategories(select, categories, type = '') {
    const currentValue = select.value;
    const filtered = type ? categories.filter(item => item.type === type) : categories;

    select.replaceChildren();
    const first = document.createElement('option');
    first.value = '';
    first.textContent = type ? 'Выберите категорию' : 'Все категории';
    select.appendChild(first);

    filtered.forEach(category => {
        const option = document.createElement('option');
        option.value = category.id;
        option.textContent = category.name;
        select.appendChild(option);
    });

    if (filtered.some(item => String(item.id) === currentValue)) {
        select.value = currentValue;
    }
}

export function renderTransactions(container, transactions, onEdit, onDelete) {
    container.replaceChildren();

    if (transactions.length === 0) {
        const row = document.createElement('tr');
        const cell = document.createElement('td');
        cell.colSpan = 4;
        cell.className = 'empty-cell';
        cell.textContent = 'Операций пока нет';
        row.appendChild(cell);
        container.appendChild(row);
        return;
    }

    transactions.forEach(item => {
        const row = document.createElement('tr');

        const name = document.createElement('td');
        name.textContent = item.category_name;

        const date = document.createElement('td');
        date.textContent = formatDate(item.date);

        const amount = document.createElement('td');
        amount.className = `amount ${item.type}`;
        amount.textContent = `${item.type === 'income' ? '+' : '−'} ${formatMoney(item.amount)}`;

        const actions = document.createElement('td');
        const actionBox = document.createElement('div');
        actionBox.className = 'actions';

        const editButton = document.createElement('button');
        editButton.className = 'icon-button';
        editButton.type = 'button';
        editButton.title = 'Редактировать';
        editButton.textContent = '✎';
        editButton.addEventListener('click', () => onEdit(item));

        const deleteButton = document.createElement('button');
        deleteButton.className = 'icon-button';
        deleteButton.type = 'button';
        deleteButton.title = 'Удалить';
        deleteButton.textContent = '×';
        deleteButton.addEventListener('click', () => onDelete(item.id));

        actionBox.append(editButton, deleteButton);
        actions.appendChild(actionBox);
        row.append(name, date, amount, actions);
        container.appendChild(row);
    });
}
