import React from "react";
import { DIFFICULTIES } from "../utils/sudokuEngine";

function SudokuModals({ activeModal, stats, formatTime, onClose }) {
  if (!activeModal) return null;

  return (
    <div className="modal-backdrop-custom" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        {activeModal === "stats" ? (
          <>
            <div className="modal-header-custom">
              <h3>
                <i className="bi bi-bar-chart-fill me-2"></i>Your Statistics
              </h3>
              <button type="button" className="close-btn" onClick={onClose}>
                <i className="bi bi-x-lg"></i>
              </button>
            </div>

            <div className="stats-grid">
              <div className="stat-box">
                <span className="stat-val">{stats.gamesPlayed}</span>
                <span className="stat-lbl">Played</span>
              </div>
              <div className="stat-box">
                <span className="stat-val">{stats.gamesWon}</span>
                <span className="stat-lbl">Won</span>
              </div>
              <div className="stat-box">
                <span className="stat-val">
                  {stats.gamesPlayed > 0
                    ? `${Math.round(
                        (stats.gamesWon / stats.gamesPlayed) * 100
                      )}%`
                    : "0%"}
                </span>
                <span className="stat-lbl">Win Rate</span>
              </div>
              <div className="stat-box">
                <span className="stat-val">{stats.bestStreak}</span>
                <span className="stat-lbl">Best Streak</span>
              </div>
            </div>

            <h4 className="best-times-title">Best Times</h4>
            <div className="best-times-list">
              {Object.entries(DIFFICULTIES).map(([key, cfg]) => (
                <div key={key} className="best-time-row">
                  <span>{cfg.label}</span>
                  <strong>
                    {stats.bestTimes?.[key] != null
                      ? formatTime(stats.bestTimes[key])
                      : "--:--"}
                  </strong>
                </div>
              ))}
            </div>
          </>
        ) : (
          <>
            <div className="modal-header-custom">
              <h3>
                <i className="bi bi-question-circle-fill me-2"></i>How to Play
              </h3>
              <button type="button" className="close-btn" onClick={onClose}>
                <i className="bi bi-x-lg"></i>
              </button>
            </div>
            <p className="help-text">
              Fill every row, column, and 3×3 box with the digits{" "}
              <strong>1 to 9</strong> without repeating any number.
            </p>
            <h4 className="best-times-title">Keyboard Shortcuts</h4>
            <div className="shortcuts-list">
              <div>
                <kbd>1</kbd>–<kbd>9</kbd> <span>Place digit or toggle note</span>
              </div>
              <div>
                <kbd>Arrow Keys</kbd> <span>Move cell selection</span>
              </div>
              <div>
                <kbd>N</kbd> <span>Toggle Notes mode</span>
              </div>
              <div>
                <kbd>Backspace</kbd> / <kbd>Del</kbd> <span>Erase cell</span>
              </div>
              <div>
                <kbd>Ctrl+Z</kbd> / <kbd>Ctrl+Y</kbd> <span>Undo / Redo</span>
              </div>
              <div>
                <kbd>P</kbd> <span>Pause / Resume</span>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default SudokuModals;
