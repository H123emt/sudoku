import React, { useState, useEffect } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";
import "../page_css/Sudoku.css";

function Sudoku() {
  const createInitialGrid = () => {
    return [
      [5, 3, 0, 0, 7, 0, 0, 0, 0],
      [6, 0, 0, 1, 9, 5, 0, 0, 0],
      [0, 9, 8, 0, 0, 0, 0, 6, 0],
      [8, 0, 0, 0, 6, 0, 0, 0, 3],
      [4, 0, 0, 8, 0, 3, 0, 0, 1],
      [7, 0, 0, 0, 2, 0, 0, 0, 6],
      [0, 6, 0, 0, 0, 0, 2, 8, 0],
      [0, 0, 0, 4, 1, 9, 0, 0, 5],
      [0, 0, 0, 0, 8, 0, 0, 7, 9],
    ];
  };

  const [grid, setGrid] = useState(createInitialGrid());
  const [selectedCell, setSelectedCell] = useState({ row: null, col: null });
  const [initialPuzzle, setInitialPuzzle] = useState(createInitialGrid());
  const [timer, setTimer] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [mistakes, setMistakes] = useState(0);
  const [notes, setNotes] = useState(false);
  const [noteGrid, setNoteGrid] = useState(
    Array(9)
      .fill()
      .map(() =>
        Array(9)
          .fill()
          .map(() => []),
      ),
  );
  const [history, setHistory] = useState([createInitialGrid()]);
  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => {
    let interval = null;
    if (isActive) {
      interval = setInterval(() => {
        setTimer((timer) => timer + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isActive]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const isValidMove = (row, col, value) => {
    for (let c = 0; c < 9; c++) {
      if (c !== col && grid[row][c] === value) return false;
    }
    for (let r = 0; r < 9; r++) {
      if (r !== row && grid[r][col] === value) return false;
    }
    const boxRow = Math.floor(row / 3) * 3;
    const boxCol = Math.floor(col / 3) * 3;
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        if (
          boxRow + r !== row &&
          boxCol + c !== col &&
          grid[boxRow + r][boxCol + c] === value
        ) {
          return false;
        }
      }
    }
    return true;
  };

  const handleCellChange = (row, col, value) => {
  if (initialPuzzle[row][col] !== 0) return;
  const num = value === "" ? 0 : parseInt(value);
  if (value === "" || (num >= 1 && num <= 9)) {
    const newGrid = grid.map(row => [...row]); 
    newGrid[row][col] = num;
    if (grid[row][col] !== num) {
      const newHistory = history.slice(0, currentStep + 1);
      newHistory.push(newGrid);
      setHistory(newHistory);
      setCurrentStep(currentStep + 1);
      setGrid(newGrid);
      if (num !== 0 && !isValidMove(row, col, num)) {
        setMistakes(mistakes + 1);
      }
      if (!isActive) {
        setIsActive(true);
      }
    }
  }
};

  const handleUndo = () => {
  if (currentStep > 0) {
    const previousStep = currentStep - 1;
    setCurrentStep(previousStep);
    setGrid(history[previousStep]);
    setNoteGrid(Array(9).fill().map(() => Array(9).fill().map(() => [])));
  }
};

  const handleRedo = () => {
  if (currentStep < history.length - 1) {
    const nextStep = currentStep + 1;
    setCurrentStep(nextStep);
    setGrid(history[nextStep]);
    setNoteGrid(Array(9).fill().map(() => Array(9).fill().map(() => [])));
  }
};

  const handleNoteToggle = (row, col, num) => {
    const newNoteGrid = [...noteGrid];
    if (newNoteGrid[row][col].includes(num)) {
      newNoteGrid[row][col] = newNoteGrid[row][col].filter((n) => n !== num);
    } else {
      newNoteGrid[row][col] = [...newNoteGrid[row][col], num].sort();
    }
    setNoteGrid(newNoteGrid);
  };

  const isPuzzleSolved = () => {
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        if (grid[r][c] === 0) return false;
        if (!isValidMove(r, c, grid[r][c])) return false;
      }
    }
    return true;
  };

  const newGame = (diff) => {
    setDifficulty(diff);
    const newGrid = createInitialGrid();
    setGrid(newGrid);
    setInitialPuzzle(createInitialGrid());
    setHistory([newGrid]);
    setCurrentStep(0);
    setTimer(0);
    setIsActive(false);
    setMistakes(0);
    setNoteGrid(
      Array(9)
        .fill()
        .map(() =>
          Array(9)
            .fill()
            .map(() => []),
        ),
    );
    setSelectedCell({ row: null, col: null });
  };

  const checkSolution = () => {
    if (isPuzzleSolved()) {
      alert("Congratulations! You solved the puzzle!");
      setIsActive(false);
    } else {
      alert("Puzzle is not solved yet. Keep trying!");
    }
  };

  const getCellClassName = (row, col) => {
    let className = "sudoku-cell";
    if (col % 3 === 2 && col !== 8) className += " right-border";
    if (row % 3 === 2 && row !== 8) className += " bottom-border";
    if (selectedCell.row === row && selectedCell.col === col) {
      className += " selected-cell";
    }
    if (initialPuzzle[row][col] !== 0) {
      className += " initial-cell";
    }
    if (grid[row][col] !== 0 && !isValidMove(row, col, grid[row][col])) {
      className += " invalid-cell";
    }
    return className;
  };

  return (
    <div className="sudoku-container">
      <div className="container-fluid">
        <div className="text-center mb-1">
          <h1 className="sudoku-title">SUDOKU</h1>
        </div>
        <div className="game-controls">
          <div className="d-flex justify-content-between align-items-center flex-wrap">
            <div className="difficulty-buttons mb-1 mb-sm-0">
              <button
                className="btn btn-sm btn-primary me-2"
                onClick={handleUndo}
                disabled={currentStep === 0}
              >
                <i className="bi bi-arrow-counterclockwise me-1"></i>Undo
              </button>
              <button
                className="btn btn-sm btn-primary"
                onClick={handleRedo}
                disabled={currentStep === history.length - 1}
              >
                <i className="bi bi-arrow-clockwise me-1"></i>Redo
              </button>
            </div>

            <div className="game-stats">
              <span className="badge bg-primary me-3">
                <i className="bi bi-clock"></i> {formatTime(timer)}
              </span>
              <span className="badge bg-danger">
                <i className="bi bi-exclamation-triangle"></i> {mistakes}
              </span>
            </div>

            <div className="game-actions">
              <button
                className={`btn ${notes ? "btn-warning" : "btn-outline-secondary"}`}
                onClick={() => setNotes(!notes)}
              >
                <i
                  className={`bi ${notes ? "bi-pencil-fill" : "bi-pencil"}`}
                ></i>
                {notes ? " Notes On" : " Notes"}
              </button>
            </div>
          </div>
        </div>

        <div className="game-main-layout">
          <div className="sudoku-grid-container">
            <div className="sudoku-grid">
              <table className="sudoku-table">
                <tbody>
                  {grid.map((row, rowIndex) => (
                    <tr key={rowIndex}>
                      {row.map((cell, colIndex) => (
                        <td
                          key={`${rowIndex}-${colIndex}`}
                          className={getCellClassName(rowIndex, colIndex)}
                          onClick={() =>
                            setSelectedCell({ row: rowIndex, col: colIndex })
                          }
                        >
                          {notes &&
                          initialPuzzle[rowIndex][colIndex] === 0 &&
                          grid[rowIndex][colIndex] === 0 &&
                          noteGrid[rowIndex][colIndex].length > 0 ? (
                            <div className="note-cells">
                              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
                                <span key={num} className="note-cell">
                                  {noteGrid[rowIndex][colIndex].includes(num)
                                    ? num
                                    : ""}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <input
                              type="text"
                              className="cell-input"
                              value={cell === 0 ? "" : cell}
                              onChange={(e) => {
                                if (
                                  notes &&
                                  initialPuzzle[rowIndex][colIndex] === 0
                                ) {
                                  const num = parseInt(e.target.value);
                                  if (e.target.value && num >= 1 && num <= 9) {
                                    handleNoteToggle(rowIndex, colIndex, num);
                                  }
                                } else {
                                  handleCellChange(
                                    rowIndex,
                                    colIndex,
                                    e.target.value,
                                  );
                                }
                              }}
                              maxLength="1"
                              readOnly={initialPuzzle[rowIndex][colIndex] !== 0}
                            />
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="number-pad-container">
            <div className="number-pad-title">
              {notes ? "NOTES" : "NUMBERS"}
            </div>
            <div className="number-pad">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
                <button
                  key={num}
                  className="number-btn"
                  onClick={() => {
                    if (
                      selectedCell.row !== null &&
                      selectedCell.col !== null
                    ) {
                      if (notes) {
                        handleNoteToggle(
                          selectedCell.row,
                          selectedCell.col,
                          num,
                        );
                      } else {
                        handleCellChange(
                          selectedCell.row,
                          selectedCell.col,
                          num,
                        );
                      }
                    }
                  }}
                >
                  {num}
                </button>
              ))}
            </div>
            <div className="delete-btn-container">
              <button
                className="delete-btn"
                onClick={() => {
                  if (selectedCell.row !== null && selectedCell.col !== null) {
                    if (notes) {
                      setNoteGrid((prev) => {
                        const newGrid = [...prev];
                        newGrid[selectedCell.row][selectedCell.col] = [];
                        return newGrid;
                      });
                    } else {
                      handleCellChange(selectedCell.row, selectedCell.col, "");
                    }
                  }
                }}
              >
                <span className="delete-icon">⌫</span> Clear
              </button>
            </div>
          </div>
        </div>

        <div className="footer-controls">
          <button
            className="btn btn-outline-light"
            onClick={() => newGame(difficulty)}
          >
            <i className="bi bi-plus-circle me-2"></i>New Game
          </button>
          <button
            className="btn btn-outline-light"
            onClick={() => setIsActive(!isActive)}
          >
            <i className={`bi ${isActive ? "bi-pause" : "bi-play"} me-2`}></i>
            {isActive ? "Pause" : "Resume"}
          </button>
          <button className="btn btn-outline-light" onClick={checkSolution}>
            <i className="bi bi-check-circle me-2"></i>Check
          </button>
        </div>
      </div>
    </div>
  );
}

export default Sudoku;
