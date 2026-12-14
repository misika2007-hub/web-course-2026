import { useEffect, useMemo, useState } from "react";
import {
  addTask,
  deleteTask,
  filterTasks,
  getTaskStats,
  loadTasks,
  saveTasks,
  sortTasks,
  toggleTask
} from "../models/taskModel";

// Контроллер приложения
export function useTodoController() {
  const [tasks, setTasks] = useState(loadTasks);
  const [filter, setFilter] = useState("all");
  const [sort, setSort] = useState("newest");

  useEffect(() => {
    saveTasks(tasks);
  }, [tasks]);

  const visibleTasks = useMemo(() => {
    const filtered = filterTasks(tasks, filter);
    return sortTasks(filtered, sort);
  }, [tasks, filter, sort]);

  const stats = useMemo(() => getTaskStats(tasks), [tasks]);

  function handleAddTask(text) {
    setTasks((currentTasks) => addTask(currentTasks, text));
  }

  function handleToggleTask(id) {
    setTasks((currentTasks) => toggleTask(currentTasks, id));
  }

  function handleDeleteTask(id) {
    setTasks((currentTasks) => deleteTask(currentTasks, id));
  }

  return {
    tasks,
    visibleTasks,
    filter,
    sort,
    stats,
    setFilter,
    setSort,
    addTask: handleAddTask,
    toggleTask: handleToggleTask,
    deleteTask: handleDeleteTask
  };
}
