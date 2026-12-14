export default function Stats({ stats }) {
  const percent = stats.total ? Math.round((stats.completed / stats.total) * 100) : 0;

  return (
    <div className="stats-panel">
      <div className="stat">
        <strong>{String(stats.active).padStart(2, "0")}</strong>
        <span>АКТИВНЫЕ</span>
      </div>
      <div className="stat">
        <strong>{String(stats.completed).padStart(2, "0")}</strong>
        <span>ВЫПОЛНЕНО</span>
      </div>
      <div className="progress-stat">
        <div className="progress-label">
          <span>ПРОГРЕСС</span>
          <strong>{percent}%</strong>
        </div>
        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${percent}%` }} />
        </div>
      </div>
    </div>
  );
}
