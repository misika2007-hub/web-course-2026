import {
    getCategories, getTransactions, createTransaction,
    updateTransaction, deleteTransaction
} from './api.js';
import {
    formatMoney, renderCategories, renderTransactions
} from './ui.js';

const form = document.getElementById('transaction-form');
const amountInput = document.getElementById('amount');
const categorySelect = document.getElementById('category');
const dateInput = document.getElementById('date');
const commentInput = document.getElementById('comment');
const formMessage = document.getElementById('form-message');
const submitButton = document.getElementById('submit-button');
const cancelButton = document.getElementById('cancel-edit');
const formTitle = document.getElementById('form-title');
const listMessage = document.getElementById('list-message');
const transactionsList = document.getElementById('transactions-list');

const typeInputs = document.querySelectorAll('input[name="type"]');
const filterType = document.getElementById('filter-type');
const filterCategory = document.getElementById('filter-category');
const filterFrom = document.getElementById('filter-from');
const filterTo = document.getElementById('filter-to');

let categories = [];
let transactions = [];
let editingId = null;

function selectedType() {
    return document.querySelector('input[name="type"]:checked').value;
}

function showMessage(element, message, success = false) {
    element.textContent = message;
    element.classList.toggle('success', success);
}

function updateSummary() {
    const income = transactions
        .filter(item => item.type === 'income')
        .reduce((sum, item) => sum + Number(item.amount), 0);

    const expense = transactions
        .filter(item => item.type === 'expense')
        .reduce((sum, item) => sum + Number(item.amount), 0);

    document.getElementById('income-total').textContent = formatMoney(income);
    document.getElementById('expense-total').textContent = formatMoney(expense);
    document.getElementById('balance').textContent = formatMoney(income - expense);
    document.getElementById('records-count').textContent = `${transactions.length} записей`;
}

async function loadCategories() {
    categories = await getCategories();
    renderCategories(categorySelect, categories, selectedType());
    renderCategories(filterCategory, categories);
}

async function loadTransactions() {
    listMessage.textContent = '';
    transactionsList.innerHTML = '<tr><td colspan="4" class="empty-cell">Загрузка...</td></tr>';

    try {
        transactions = await getTransactions({
            type: filterType.value,
            category_id: filterCategory.value,
            from: filterFrom.value,
            to: filterTo.value
        });

        renderTransactions(transactionsList, transactions, startEdit, removeTransaction);
        updateSummary();
    } catch (error) {
        transactionsList.innerHTML = '<tr><td colspan="4" class="empty-cell">Не удалось загрузить операции</td></tr>';
        showMessage(listMessage, error.message);
    }
}

// Форма операции

function resetForm() {
    editingId = null;
    form.reset();
    dateInput.value = new Date().toISOString().slice(0, 10);
    renderCategories(categorySelect, categories, selectedType());
    formTitle.textContent = 'Добавить операцию';
    submitButton.innerHTML = 'Добавить операцию <span>→</span>';
    cancelButton.classList.add('hidden');
    showMessage(formMessage, '');
}

function startEdit(item) {
    editingId = item.id;
    document.querySelector(`input[name="type"][value="${item.type}"]`).checked = true;
    renderCategories(categorySelect, categories, item.type);
    amountInput.value = item.amount;
    categorySelect.value = item.category_id;
    dateInput.value = item.date;
    commentInput.value = item.comment || '';
    formTitle.textContent = 'Редактировать операцию';
    submitButton.innerHTML = 'Сохранить изменения <span>→</span>';
    cancelButton.classList.remove('hidden');
    showMessage(formMessage, '');
    form.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

async function removeTransaction(id) {
    if (!confirm('Удалить эту операцию?')) return;

    try {
        await deleteTransaction(id);
        if (editingId === id) resetForm();
        await loadTransactions();
    } catch (error) {
        showMessage(listMessage, error.message);
    }
}

form.addEventListener('submit', async event => {
    event.preventDefault();

    const data = {
        amount: amountInput.value,
        category_id: categorySelect.value,
        date: dateInput.value,
        comment: commentInput.value.trim()
    };

    try {
        if (editingId) {
            await updateTransaction(editingId, data);
            showMessage(formMessage, 'Изменения сохранены', true);
        } else {
            await createTransaction(data);
            showMessage(formMessage, 'Операция добавлена', true);
        }

        resetForm();
        await loadTransactions();
    } catch (error) {
        showMessage(formMessage, error.message);
    }
});

typeInputs.forEach(input => {
    input.addEventListener('change', () => {
        renderCategories(categorySelect, categories, selectedType());
    });
});

cancelButton.addEventListener('click', resetForm);

// Фильтры

[filterType, filterCategory, filterFrom, filterTo].forEach(input => {
    input.addEventListener('change', loadTransactions);
});

document.getElementById('reset-filters').addEventListener('click', () => {
    filterType.value = '';
    filterCategory.value = '';
    filterFrom.value = '';
    filterTo.value = '';
    loadTransactions();
});

// Запуск

document.getElementById('today').textContent = new Date().toLocaleDateString('ru-RU', {
    day: 'numeric', month: 'long', year: 'numeric'
});
dateInput.value = new Date().toISOString().slice(0, 10);

async function init() {
    try {
        await loadCategories();
        await loadTransactions();
    } catch (error) {
        showMessage(formMessage, error.message);
        showMessage(listMessage, error.message);
    }
}

init();
