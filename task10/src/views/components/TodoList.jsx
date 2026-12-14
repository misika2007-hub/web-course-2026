import TodoItem from "./TodoItem";

export default function TodoList({ tasks, onToggle, onDelete, filter }) {
  if (tasks.length === 0) {
    const messages = {
      all: "Пока здесь пусто. Добавь первую задачу!",
      active: "Активных задач нет. Отличная работа!",
      completed: "Завершённых задач пока нет."
    };

    return (
      <div className="empty-state">
        <span className="empty-icon">✳</span>
        <p>{messages[filter]}</p>
        <small>NOTHING HERE — YET</small>
      </div>
    );
  }

  return (
    <div className="todo-list">
      {tasks.map((task, index) => (
        <TodoItem
          key={task.id}
          task={task}
          number={index + 1}
          onToggle={onToggle}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}
