import { Check, Trash2 } from "lucide-react";

export default function TodoItem({ task, number, onToggle, onDelete }) {
  return (
    <article className={`todo-item ${task.completed ? "is-completed" : ""}`}>
      <span className="item-number">{String(number).padStart(2, "0")}</span>
      <button
        className="check-button"
        type="button"
        onClick={() => onToggle(task.id)}
        aria-label={task.completed ? "Вернуть задачу в активные" : "Отметить задачу выполненной"}
        aria-pressed={task.completed}
      >
        {task.completed && <Check size={18} strokeWidth={3} />}
      </button>
      <span className="item-text">{task.text}</span>
      <span className="item-status">{task.completed ? "DONE" : "IN PROGRESS"}</span>
      <button
        className="delete-button"
        type="button"
        onClick={() => onDelete(task.id)}
        aria-label="Удалить задачу"
      >
        <Trash2 size={18} />
      </button>
    </article>
  );
}
