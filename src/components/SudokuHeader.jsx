import React from "react";

function SudokuHeader({ theme, onToggleTheme, onOpenModal }) {
  return (
    <header className="sudoku-header">
      <div className="brand-group">
        <div className="brand-logo" aria-hidden="true">
          <span>9</span>
        </div>
        <div>
          <h1 className="brand-title">Sudoku Studio</h1>
          <p className="brand-subtitle">Classic logic, distraction-free</p>
        </div>
      </div>

      <div className="header-actions">
        <button
          type="button"
          className="icon-btn"
          onClick={() => onOpenModal("stats")}
          title="Statistics"
          aria-label="Statistics"
        >
          <i className="bi bi-bar-chart-fill"></i>
        </button>
        <button
          type="button"
          className="icon-btn"
          onClick={() => onOpenModal("help")}
          title="How to Play & Shortcuts"
          aria-label="How to Play"
        >
          <i className="bi bi-question-circle-fill"></i>
        </button>
        <button
          type="button"
          className="icon-btn"
          onClick={onToggleTheme}
          title={`Switch to ${theme === "light" ? "Dark" : "Light"} Mode`}
          aria-label="Toggle Theme"
        >
          <i
            className={`bi ${
              theme === "light" ? "bi-moon-stars-fill" : "bi-sun-fill"
            }`}
          ></i>
        </button>
      </div>
    </header>
  );
}

export default SudokuHeader;
