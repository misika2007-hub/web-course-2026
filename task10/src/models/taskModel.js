const STORAGE_KEY = "todo-brutal-tasks";

// Работа с хранилищем
export function loadTasks() {
  try {
    const savedTasks = localStorage.getItem(STORAGE_KEY);
    return savedTasks ? JSON.parse(savedTasks) : [];
  } catch {
    return [];
  }
}

export function saveTasks(tasks) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

// Операции над задачами
export function createTask(text) {
  return {
    id: globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random()}`,
    text: text.trim(),
    completed: false,
    createdAt: Date.now()
  };
}

export function addTask(tasks, text) {
  const value = text.trim();
  if (!value) return tasks;
  return [...tasks, createTask(value)];
}

export function toggleTask(tasks, id) {
  return tasks.map((task) =>
    task.id === id ? { ...task, completed: !task.completed } : task
  );
}

export function deleteTask(tasks, id) {
  return tasks.filter((task) => task.id !== id);
}

export function filterTasks(tasks, filter) {
  if (filter === "active") return tasks.filter((task) => !task.completed);
  if (filter === "completed") return tasks.filter((task) => task.completed);
  return tasks;
}

export function sortTasks(tasks, sort) {
  const result = [...tasks];

  switch (sort) {
    case "az":
      return result.sort((a, b) => a.text.localeCompare(b.text, "ru"));
    case "za":
      return result.sort((a, b) => b.text.localeCompare(a.text, "ru"));
    case "oldest":
      return result.sort((a, b) => a.createdAt - b.createdAt);
    case "newest":
    default:
      return result.sort((a, b) => b.createdAt - a.createdAt);
  }
}

export function getTaskStats(tasks) {
  const completed = tasks.filter((task) => task.completed).length;
  return {
    total: tasks.length,
    completed,
    active: tasks.length - completed
  };
}
