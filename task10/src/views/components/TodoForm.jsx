import { useState } from "react";

export default function TodoForm({ onAdd }) {
  const [text, setText] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    if (!text.trim()) return;
    onAdd(text);
    setText("");
  }

  return (
    <form className="todo-form" onSubmit={handleSubmit}>
      <label className="input-label" htmlFor="task-input">НОВАЯ ЗАДАЧА</label>
      <div className="input-row">
        <input
          id="task-input"
          type="text"
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="Что необходимо сделать?"
          maxLength={120}
          aria-label="Текст новой задачи"
        />
        <button className="add-button" type="submit" disabled={!text.trim()}>
          <span>ДОБАВИТЬ</span><b>+</b>
        </button>
      </div>
    </form>
  );
}
