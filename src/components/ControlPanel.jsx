import React from "react";
import { DIFFICULTIES } from "../utils/sudokuEngine";

function ControlPanel({
  canUndo,
  canRedo,
  hasSelection,
  notesMode,
  hintsLeft,
  isPaused,
  gameStatus,
  remainingCounts,
  selectedValue,
  difficulty,
  onUndo,
  onRedo,
  onErase,
  onToggleNotes,
  onHint,
  onNumberClick,
  onNewGame,
}) {
  const isPlaying = gameStatus === "playing" && !isPaused;

  return (
    <aside className="control-panel">
      {/* Tool Actions */}
      <div className="tool-actions">
        <button
          type="button"
          className="tool-btn"
          onClick={onUndo}
          disabled={!canUndo || !isPlaying}
          title="Undo (Ctrl+Z)"
        >
          <i className="bi bi-arrow-counterclockwise"></i>
          <span>Undo</span>
        </button>

        <button
          type="button"
          className="tool-btn"
          onClick={onRedo}
          disabled={!canRedo || !isPlaying}
          title="Redo (Ctrl+Y)"
        >
          <i className="bi bi-arrow-clockwise"></i>
          <span>Redo</span>
        </button>

        <button
          type="button"
          className="tool-btn"
          onClick={onErase}
          disabled={!hasSelection || !isPlaying}
          title="Erase (Backspace)"
        >
          <i className="bi bi-eraser-fill"></i>
          <span>Erase</span>
        </button>

        <button
          type="button"
          className={`tool-btn ${notesMode ? "active" : ""}`}
          onClick={onToggleNotes}
          title="Toggle Notes (N)"
        >
          <i className={`bi ${notesMode ? "bi-pencil-fill" : "bi-pencil"}`}></i>
          <span>Notes {notesMode ? "On" : "Off"}</span>
        </button>

        <button
          type="button"
          className="tool-btn"
          onClick={onHint}
          disabled={hintsLeft <= 0 || !isPlaying}
          title="Reveal a cell"
        >
          <i className="bi bi-lightbulb-fill"></i>
          <span>Hint ({hintsLeft})</span>
        </button>
      </div>

      {/* Number Pad */}
      <div className="number-pad">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => {
          const left = remainingCounts[num];
          const isDone = left === 0 && !notesMode;
          return (
            <button
              key={num}
              type="button"
              className={`num-key ${isDone ? "completed" : ""} ${
                selectedValue === num ? "highlighted" : ""
              }`}
              disabled={isDone || !isPlaying}
              onClick={() => onNumberClick(num)}
            >
              <span className="num-digit">{num}</span>
              <span className="num-left">{left}</span>
            </button>
          );
        })}
      </div>

      {/* New Game CTA */}
      <button type="button" className="new-game-btn" onClick={onNewGame}>
        <i className="bi bi-plus-circle-fill me-2"></i>
        New {DIFFICULTIES[difficulty].label} Game
      </button>
    </aside>
  );
}

export default ControlPanel;
