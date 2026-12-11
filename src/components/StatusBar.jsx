import React from "react";
import { DIFFICULTIES } from "../utils/sudokuEngine";

function StatusBar({
  difficulty,
  onSelectDifficulty,
  mistakes,
  maxMistakes,
  mistakeLimitEnabled,
  timer,
  formatTime,
  isPaused,
  gameStatus,
  onTogglePause,
}) {
  return (
    <section className="status-bar">
      <div className="difficulty-pills" role="group" aria-label="Difficulty">
        {Object.entries(DIFFICULTIES).map(([key, cfg]) => (
          <button
            key={key}
            type="button"
            className={`diff-pill ${difficulty === key ? "active" : ""}`}
            onClick={() => onSelectDifficulty(key)}
          >
            {cfg.label}
          </button>
        ))}
      </div>

      <div className="live-metrics">
        <div
          className={`metric-chip ${
            mistakeLimitEnabled && mistakes >= maxMistakes - 1 ? "danger" : ""
          }`}
          title="Mistakes"
        >
          <i className="bi bi-exclamation-circle"></i>
          <span>
            {mistakes}
            {mistakeLimitEnabled ? `/${maxMistakes}` : ""}
          </span>
        </div>

        <div className="metric-chip" title="Elapsed Time">
          <i className="bi bi-clock"></i>
          <span>{formatTime(timer)}</span>
        </div>

        <button
          type="button"
          className="metric-btn"
          onClick={onTogglePause}
          disabled={gameStatus !== "playing"}
          title={isPaused ? "Resume (P)" : "Pause (P)"}
        >
          <i
            className={`bi ${isPaused ? "bi-play-fill" : "bi-pause-fill"}`}
          ></i>
        </button>
      </div>
    </section>
  );
}

export default StatusBar;
