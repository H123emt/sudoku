import React from "react";
import { DIFFICULTIES, isValidPlacement } from "../utils/sudokuEngine";

function SudokuBoard({
  grid,
  noteGrid,
  initialPuzzle,
  solution,
  selectedCell,
  selectedValue,
  lastPlacedCell,
  isPaused,
  gameStatus,
  difficulty,
  timer,
  mistakes,
  maxMistakes,
  formatTime,
  onSelectCell,
  onResume,
  onNewGame,
  onContinueAnyway,
}) {
  const getCellClassName = (row, col) => {
    const classes = ["sudoku-cell"];
    if (col % 3 === 2 && col !== 8) classes.push("right-border");
    if (row % 3 === 2 && row !== 8) classes.push("bottom-border");

    const isSelected = selectedCell.row === row && selectedCell.col === col;
    const isInitial = initialPuzzle[row][col] !== 0;
    const val = grid[row][col];

    if (isInitial) classes.push("initial-cell");
    else if (val !== 0) classes.push("user-cell");

    if (isSelected) {
      classes.push("selected-cell");
    } else if (selectedCell.row !== null && selectedCell.col !== null) {
      const sameBox =
        Math.floor(row / 3) === Math.floor(selectedCell.row / 3) &&
        Math.floor(col / 3) === Math.floor(selectedCell.col / 3);
      if (row === selectedCell.row || col === selectedCell.col || sameBox) {
        classes.push("peer-cell");
      }
      if (selectedValue !== 0 && val === selectedValue) {
        classes.push("same-number-cell");
      }
    }

    if (
      val !== 0 &&
      !isInitial &&
      (val !== solution[row][col] || !isValidPlacement(grid, row, col, val))
    ) {
      classes.push("invalid-cell");
    }

    if (
      lastPlacedCell &&
      lastPlacedCell.row === row &&
      lastPlacedCell.col === col
    ) {
      classes.push("just-placed");
    }

    return classes.join(" ");
  };

  return (
    <div className="board-wrapper">
      <div
        className={`sudoku-board ${isPaused ? "is-paused" : ""}`}
        role="grid"
        aria-label="Sudoku Board"
      >
        {grid.map((row, rowIndex) =>
          row.map((cell, colIndex) => {
            const cellNotes = noteGrid[rowIndex][colIndex];
            const showNotes = cell === 0 && cellNotes.length > 0;
            return (
              <button
                key={`${rowIndex}-${colIndex}`}
                type="button"
                className={getCellClassName(rowIndex, colIndex)}
                onClick={() => onSelectCell({ row: rowIndex, col: colIndex })}
                aria-label={`Row ${rowIndex + 1} Column ${colIndex + 1}${
                  cell !== 0 ? ` value ${cell}` : " empty"
                }`}
              >
                {showNotes ? (
                  <div className="note-cells">
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                      <span
                        key={n}
                        className={`note-cell ${
                          selectedValue === n ? "note-highlight" : ""
                        }`}
                      >
                        {cellNotes.includes(n) ? n : ""}
                      </span>
                    ))}
                  </div>
                ) : (
                  <span className="cell-value">{cell === 0 ? "" : cell}</span>
                )}
              </button>
            );
          })
        )}
      </div>

      {/* Pause Overlay */}
      {isPaused && gameStatus === "playing" && (
        <div className="board-overlay">
          <div className="overlay-card">
            <i className="bi bi-pause-circle overlay-icon"></i>
            <h3>Game Paused</h3>
            <p>Take a breather. Your progress is saved.</p>
            <button type="button" className="primary-cta" onClick={onResume}>
              <i className="bi bi-play-fill me-1"></i> Resume Game
            </button>
          </div>
        </div>
      )}

      {/* Victory Overlay */}
      {gameStatus === "won" && (
        <div className="board-overlay">
          <div className="overlay-card victory">
            <i className="bi bi-trophy-fill overlay-icon"></i>
            <h3>Puzzle Solved!</h3>
            <p>
              {DIFFICULTIES[difficulty].label} completed in{" "}
              <strong>{formatTime(timer)}</strong> with{" "}
              <strong>{mistakes}</strong>{" "}
              {mistakes === 1 ? "mistake" : "mistakes"}.
            </p>
            <button type="button" className="primary-cta" onClick={onNewGame}>
              <i className="bi bi-arrow-repeat me-1"></i> Play Again
            </button>
          </div>
        </div>
      )}

      {/* Game Over Overlay */}
      {gameStatus === "lost" && (
        <div className="board-overlay">
          <div className="overlay-card danger">
            <i className="bi bi-x-octagon-fill overlay-icon"></i>
            <h3>Game Over</h3>
            <p>You reached {maxMistakes} mistakes on this puzzle.</p>
            <div className="overlay-actions">
              <button
                type="button"
                className="secondary-cta"
                onClick={onContinueAnyway}
              >
                Continue Anyway
              </button>
              <button
                type="button"
                className="primary-cta"
                onClick={onNewGame}
              >
                New Puzzle
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default SudokuBoard;
