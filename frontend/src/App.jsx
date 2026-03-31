import { useState, useRef, useEffect, useCallback } from "react";
import WebcamDetector from "./components/WebcamDetector";
import StatsPanel from "./components/StatsPanel";
import "./App.css";

export default function App() {
  const [isRunning, setIsRunning] = useState(false);
  const [detections, setDetections] = useState([]);
  const [stats, setStats] = useState({
    fps: 0,
    inferenceMs: 0,
    totalDetections: 0,
    sessionTime: 0,
  });
  const [confidence, setConfidence] = useState(0.4);
  const [error, setError] = useState(null);
  const sessionStart = useRef(null);
  const totalDetectionsRef = useRef(0);

  const handleDetections = useCallback((result) => {
    setDetections(result.detections || []);
    totalDetectionsRef.current += result.count || 0;

    setStats((prev) => ({
      ...prev,
      inferenceMs: result.inference_ms || 0,
      totalDetections: totalDetectionsRef.current,
      sessionTime: sessionStart.current
        ? Math.floor((Date.now() - sessionStart.current) / 1000)
        : 0,
    }));
  }, []);

  const handleFpsUpdate = useCallback((fps) => {
    setStats((prev) => ({ ...prev, fps }));
  }, []);

  const handleStart = () => {
    setIsRunning(true);
    setError(null);
    sessionStart.current = Date.now();
    totalDetectionsRef.current = 0;
  };

  const handleStop = () => {
    setIsRunning(false);
    setDetections([]);
  };

  const handleError = useCallback((err) => {
    setError(err);
    setIsRunning(false);
  }, []);

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-left">
          <div className="logo">
            <span className="logo-icon">⬡</span>
            <span className="logo-text">YOLO<span className="logo-accent">detect</span></span>
          </div>
          <span className="header-badge">YOLOv8 · Real-Time</span>
        </div>
        <div className="header-right">
          <div className="confidence-control">
            <label>Confidence</label>
            <input
              type="range"
              min="0.1"
              max="0.9"
              step="0.05"
              value={confidence}
              onChange={(e) => setConfidence(parseFloat(e.target.value))}
              disabled={isRunning}
            />
            <span className="conf-value">{Math.round(confidence * 100)}%</span>
          </div>
          <button
            className={`btn-control ${isRunning ? "btn-stop" : "btn-start"}`}
            onClick={isRunning ? handleStop : handleStart}
          >
            {isRunning ? (
              <><span className="btn-dot btn-dot-stop" /> Stop</>
            ) : (
              <><span className="btn-dot btn-dot-start" /> Start</>
            )}
          </button>
        </div>
      </header>

      {error && (
        <div className="error-banner">
          <span>⚠ {error}</span>
          <button onClick={() => setError(null)}>✕</button>
        </div>
      )}

      <main className="app-main">
        <div className="detector-wrapper">
          <WebcamDetector
            isRunning={isRunning}
            confidence={confidence}
            onDetections={handleDetections}
            onFpsUpdate={handleFpsUpdate}
            onError={handleError}
          />
        </div>
        <aside className="sidebar">
          <StatsPanel stats={stats} isRunning={isRunning} />
          <DetectionList detections={detections} />
        </aside>
      </main>
    </div>
  );
}

function DetectionList({ detections }) {
  return (
    <div className="detection-list">
      <div className="panel-header">
        <span>Live Detections</span>
        <span className="count-badge">{detections.length}</span>
      </div>
      <div className="detection-items">
        {detections.length === 0 ? (
          <div className="empty-state">No objects detected</div>
        ) : (
          detections.map((d, i) => (
            <div key={i} className="detection-item">
              <div
                className="det-color"
                style={{
                  background: `rgb(${d.color[0]},${d.color[1]},${d.color[2]})`,
                }}
              />
              <span className="det-label">{d.label}</span>
              <div className="conf-bar-wrap">
                <div
                  className="conf-bar-fill"
                  style={{
                    width: `${d.confidence * 100}%`,
                    background: `rgb(${d.color[0]},${d.color[1]},${d.color[2]})`,
                  }}
                />
              </div>
              <span className="det-conf">{Math.round(d.confidence * 100)}%</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
