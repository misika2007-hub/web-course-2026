const taskForm = document.getElementById('task-form');
const taskInput = document.getElementById('task-input');
const taskList = document.getElementById('task-list');
const formMessage = document.getElementById('form-message');

const remainingCount = document.getElementById('remaining-count');
const completedCount = document.getElementById('completed-count');
const totalCount = document.getElementById('total-count');
const filterButtons = document.querySelectorAll('.filter-button');

let tasks = [];
let currentFilter = 'all';
let nextId = 1;

// Отрисовка списка

function render() {
    taskList.replaceChildren();

    const visibleTasks = tasks.filter(task => {
        if (currentFilter === 'active') return !task.completed;
        if (currentFilter === 'completed') return task.completed;
        return true;
    });

    visibleTasks.forEach(task => {
        const item = document.createElement('li');
        item.className = 'task-item';
        if (task.completed) item.classList.add('completed');

        const checkButton = document.createElement('button');
        checkButton.className = 'task-check';
        checkButton.type = 'button';
        checkButton.setAttribute('aria-label', task.completed
            ? 'Вернуть задачу в активные'
            : 'Отметить задачу выполненной');

        const checkMark = document.createElement('span');
        checkMark.textContent = task.completed ? '✓' : '';
        checkButton.appendChild(checkMark);
        checkButton.addEventListener('click', () => toggleTask(task.id));

        const text = document.createElement('span');
        text.className = 'task-text';
        text.textContent = task.text;

        const tag = document.createElement('span');
        tag.className = 'task-tag';
        tag.textContent = task.completed ? 'ГОТОВО' : 'В ПЛАНЕ';

        const deleteButton = document.createElement('button');
        deleteButton.className = 'delete-button';
        deleteButton.type = 'button';
        deleteButton.textContent = '×';
        deleteButton.setAttribute('aria-label', 'Удалить задачу');
        deleteButton.addEventListener('click', () => deleteTask(task.id));

        item.append(checkButton, text, tag, deleteButton);
        taskList.appendChild(item);
    });

    if (visibleTasks.length === 0) {
        const empty = document.createElement('li');
        empty.className = 'empty-state';

        const title = document.createElement('strong');
        const description = document.createElement('span');

        if (tasks.length === 0) {
            title.textContent = 'Пока здесь пусто';
            description.textContent = 'Добавь первую задачу в список.';
        } else {
            title.textContent = 'Задач не найдено';
            description.textContent = 'Попробуй выбрать другой фильтр.';
        }

        empty.append(title, description);
        taskList.appendChild(empty);
    }

    const completed = tasks.filter(task => task.completed).length;
    const remaining = tasks.length - completed;

    remainingCount.textContent = remaining;
    completedCount.textContent = completed;
    totalCount.textContent = `${tasks.length} ${getTaskWord(tasks.length)}`;
}

function getTaskWord(number) {
    const lastTwo = number % 100;
    const last = number % 10;

    if (lastTwo >= 11 && lastTwo <= 14) return 'ЗАДАЧ';
    if (last === 1) return 'ЗАДАЧА';
    if (last >= 2 && last <= 4) return 'ЗАДАЧИ';
    return 'ЗАДАЧ';
}

// Действия с задачами

function addTask(text) {
    const cleanText = text.trim();

    if (!cleanText) {
        formMessage.textContent = 'Напиши задачу перед добавлением.';
        taskInput.focus();
        return;
    }

    tasks.push({
        id: nextId,
        text: cleanText,
        completed: false
    });

    nextId += 1;
    currentFilter = 'all';
    updateActiveFilter();
    formMessage.textContent = '';
    taskInput.value = '';
    render();
    taskInput.focus();
}

function toggleTask(id) {
    tasks = tasks.map(task => {
        if (task.id === id) {
            return { ...task, completed: !task.completed };
        }
        return task;
    });

    render();
}

function deleteTask(id) {
    tasks = tasks.filter(task => task.id !== id);
    render();
}

// Фильтры

function updateActiveFilter() {
    filterButtons.forEach(button => {
        button.classList.toggle('active', button.dataset.filter === currentFilter);
    });
}

filterButtons.forEach(button => {
    button.addEventListener('click', () => {
        currentFilter = button.dataset.filter;
        updateActiveFilter();
        render();
    });
});

// События формы

taskForm.addEventListener('submit', event => {
    event.preventDefault();
    addTask(taskInput.value);
});

taskInput.addEventListener('input', () => {
    if (taskInput.value.trim()) {
        formMessage.textContent = '';
    }
});

// Дата и запуск

document.getElementById('current-date').textContent =
    new Date().toLocaleDateString('ru-RU', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    });

render();
