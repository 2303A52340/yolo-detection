export default function StatsPanel({ stats, isRunning }) {
  const formatTime = (s) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, "0")}`;
  };

  const tiles = [
    {
      label: "FPS",
      value: isRunning ? stats.fps : "—",
      unit: "",
      color: stats.fps >= 20 ? "#22c55e" : stats.fps >= 10 ? "#f59e0b" : "#ef4444",
    },
    {
      label: "Inference",
      value: isRunning ? stats.inferenceMs : "—",
      unit: "ms",
      color: stats.inferenceMs < 100 ? "#22c55e" : stats.inferenceMs < 300 ? "#f59e0b" : "#ef4444",
    },
    {
      label: "Detected",
      value: stats.totalDetections,
      unit: "",
      color: "#60a5fa",
    },
    {
      label: "Session",
      value: isRunning ? formatTime(stats.sessionTime) : "—",
      unit: "",
      color: "#a78bfa",
    },
  ];

  return (
    <div className="stats-panel">
      <div className="panel-header">
        <span>Performance</span>
        <span className={`status-dot ${isRunning ? "dot-live" : "dot-idle"}`}>
          {isRunning ? "● LIVE" : "○ IDLE"}
        </span>
      </div>
      <div className="stats-grid">
        {tiles.map((t) => (
          <div key={t.label} className="stat-tile">
            <div className="stat-label">{t.label}</div>
            <div className="stat-value" style={{ color: isRunning || t.value !== "—" ? t.color : undefined }}>
              {t.value}
              {t.unit && <span className="stat-unit">{t.unit}</span>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
