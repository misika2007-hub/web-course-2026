import { useTodoController } from "../controllers/useTodoController";
import TodoForm from "./components/TodoForm";
import TodoList from "./components/TodoList";
import Filters from "./components/Filters";
import Stats from "./components/Stats";

export default function App() {
  const todo = useTodoController();

  return (
    <main className="page-shell">
      <header className="topbar">
        <a className="brand" href="#" aria-label="Todo Brutal">
          TB<span>_</span>
        </a>
        <div className="topbar-note">PERSONAL PRODUCTIVITY / 2026</div>
        <div className="status-mark"><span /> SYSTEM ONLINE</div>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">YOUR DAY. YOUR RULES.</p>
          <h1>GET<br /><span>THINGS</span><br />DONE<span className="dot">.</span></h1>
          <p className="hero-description">
            Меньше откладывай.<br />Больше делай.
          </p>
        </div>
        <div className="hero-stamp" aria-hidden="true">
          <span>MAKE</span>
          <strong>IT<br />HAPPEN</strong>
          <i>★</i>
        </div>
        <div className="hero-index">№ 001 — TASK MANAGER</div>
      </section>

      <section className="workspace">
        <div className="section-heading">
          <div>
            <p className="eyebrow">01 / WORKSPACE</p>
            <h2>МОИ ЗАДАЧИ<span className="accent">.</span></h2>
          </div>
          <div className="task-counter">
            <strong>{String(todo.stats.total).padStart(2, "0")}</strong>
            <span>TOTAL<br />TASKS</span>
          </div>
        </div>

        <TodoForm onAdd={todo.addTask} />

        <Stats stats={todo.stats} />

        <div className="list-toolbar">
          <Filters value={todo.filter} onChange={todo.setFilter} />
          <label className="sort-control">
            <span>SORT BY</span>
            <select value={todo.sort} onChange={(event) => todo.setSort(event.target.value)}>
              <option value="newest">Сначала новые</option>
              <option value="oldest">Сначала старые</option>
              <option value="az">А → Я</option>
              <option value="za">Я → А</option>
            </select>
          </label>
        </div>

        <TodoList
          tasks={todo.visibleTasks}
          onToggle={todo.toggleTask}
          onDelete={todo.deleteTask}
          filter={todo.filter}
        />
      </section>

      <footer className="footer">
        <span>TODO BRUTAL © 2026</span>
        <span>BUILT TO GET IT DONE <b>✳</b></span>
        <span>END OF FILE_</span>
      </footer>
    </main>
  );
}
