import React, { useState, useEffect, useCallback, useMemo } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";
import "../page_css/Sudoku.css";
import {
  createEmptyNoteGrid,
  cloneGrid,
  cloneNoteGrid,
  generatePuzzle,
  isBoardSolved,
  getRemainingCounts,
  clearRelatedNotes,
} from "../utils/sudokuEngine";
import SudokuHeader from "../components/SudokuHeader";
import StatusBar from "../components/StatusBar";
import SudokuBoard from "../components/SudokuBoard";
import ControlPanel from "../components/ControlPanel";
import SudokuModals from "../components/SudokuModals";

const GAME_STORAGE_KEY = "sudoku_platform_save_v1";
const STATS_STORAGE_KEY = "sudoku_platform_stats_v1";
const THEME_STORAGE_KEY = "sudoku_platform_theme_v1";
const MAX_MISTAKES = 3;
const MAX_HINTS = 3;

const DEFAULT_STATS = {
  gamesPlayed: 0,
  gamesWon: 0,
  currentStreak: 0,
  bestStreak: 0,
  bestTimes: { easy: null, medium: null, hard: null, expert: null },
};

const loadSavedGame = () => {
  try {
    const raw = localStorage.getItem(GAME_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (
      parsed &&
      Array.isArray(parsed.grid) &&
      Array.isArray(parsed.solution) &&
      Array.isArray(parsed.initialPuzzle)
    ) {
      return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return null;
};

const loadStats = () => {
  try {
    const raw = localStorage.getItem(STATS_STORAGE_KEY);
    return raw ? { ...DEFAULT_STATS, ...JSON.parse(raw) } : DEFAULT_STATS;
  } catch {
    return DEFAULT_STATS;
  }
};

const formatTime = (seconds) => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, "0")}:${secs
    .toString()
    .padStart(2, "0")}`;
};

function Sudoku() {
  const savedGame = useMemo(() => loadSavedGame(), []);
  const initialGenerated = useMemo(
    () => (savedGame ? null : generatePuzzle("medium")),
    [savedGame]
  );

  const [difficulty, setDifficulty] = useState(
    savedGame?.difficulty || "medium"
  );
  const [initialPuzzle, setInitialPuzzle] = useState(
    savedGame ? savedGame.initialPuzzle : initialGenerated.puzzle
  );
  const [solution, setSolution] = useState(
    savedGame ? savedGame.solution : initialGenerated.solution
  );
  const [grid, setGrid] = useState(
    savedGame ? savedGame.grid : cloneGrid(initialGenerated.puzzle)
  );
  const [noteGrid, setNoteGrid] = useState(
    savedGame?.noteGrid || createEmptyNoteGrid()
  );
  const [history, setHistory] = useState(
    savedGame?.history || [
      {
        grid: cloneGrid(savedGame ? savedGame.grid : initialGenerated.puzzle),
        noteGrid: savedGame?.noteGrid || createEmptyNoteGrid(),
      },
    ]
  );
  const [currentStep, setCurrentStep] = useState(savedGame?.currentStep || 0);

  const [selectedCell, setSelectedCell] = useState({ row: null, col: null });
  const [timer, setTimer] = useState(savedGame?.timer || 0);
  const [isPaused, setIsPaused] = useState(false);
  const [mistakes, setMistakes] = useState(savedGame?.mistakes || 0);
  const [mistakeLimitEnabled, setMistakeLimitEnabled] = useState(true);
  const [hintsLeft, setHintsLeft] = useState(
    savedGame?.hintsLeft ?? MAX_HINTS
  );
  const [notesMode, setNotesMode] = useState(false);
  const [gameStatus, setGameStatus] = useState(
    savedGame?.gameStatus || "playing"
  );
  const [lastPlacedCell, setLastPlacedCell] = useState(null);

  const [stats, setStats] = useState(loadStats);
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem(THEME_STORAGE_KEY) || "light";
    } catch {
      return "light";
    }
  });
  const [activeModal, setActiveModal] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(
        GAME_STORAGE_KEY,
        JSON.stringify({
          difficulty,
          initialPuzzle,
          solution,
          grid,
          noteGrid,
          history: history.slice(-40),
          currentStep: Math.min(currentStep, 39),
          timer,
          mistakes,
          hintsLeft,
          gameStatus,
        })
      );
    } catch {
      // ignore
    }
  }, [
    difficulty,
    initialPuzzle,
    solution,
    grid,
    noteGrid,
    history,
    currentStep,
    timer,
    mistakes,
    hintsLeft,
    gameStatus,
  ]);

  useEffect(() => {
    try {
      localStorage.setItem(STATS_STORAGE_KEY, JSON.stringify(stats));
    } catch {
      // ignore
    }
  }, [stats]);

  useEffect(() => {
    if (isPaused || gameStatus !== "playing") return;
    const interval = setInterval(() => setTimer((t) => t + 1), 1000);
    return () => clearInterval(interval);
  }, [isPaused, gameStatus]);

  const remainingCounts = useMemo(() => getRemainingCounts(grid), [grid]);

  const pushHistory = useCallback(
    (nextGrid, nextNoteGrid) => {
      const sliced = history.slice(0, currentStep + 1);
      sliced.push({
        grid: cloneGrid(nextGrid),
        noteGrid: cloneNoteGrid(nextNoteGrid),
      });
      setHistory(sliced);
      setCurrentStep(sliced.length - 1);
    },
    [history, currentStep]
  );

  const recordWin = useCallback((finalTime, diffKey) => {
    setStats((prev) => {
      const nextStreak = prev.currentStreak + 1;
      const prevBest = prev.bestTimes?.[diffKey];
      const nextBest =
        prevBest === null || prevBest === undefined
          ? finalTime
          : Math.min(prevBest, finalTime);
      return {
        gamesPlayed: prev.gamesPlayed + 1,
        gamesWon: prev.gamesWon + 1,
        currentStreak: nextStreak,
        bestStreak: Math.max(prev.bestStreak, nextStreak),
        bestTimes: { ...prev.bestTimes, [diffKey]: nextBest },
      };
    });
  }, []);

  const startNewGame = useCallback(
    (targetDiff = difficulty) => {
      const { puzzle, solution: nextSol } = generatePuzzle(targetDiff);
      const freshNotes = createEmptyNoteGrid();
      setDifficulty(targetDiff);
      setInitialPuzzle(puzzle);
      setSolution(nextSol);
      setGrid(cloneGrid(puzzle));
      setNoteGrid(freshNotes);
      setHistory([{ grid: cloneGrid(puzzle), noteGrid: freshNotes }]);
      setCurrentStep(0);
      setSelectedCell({ row: null, col: null });
      setTimer(0);
      setIsPaused(false);
      setMistakes(0);
      setMistakeLimitEnabled(true);
      setHintsLeft(MAX_HINTS);
      setGameStatus("playing");
      setLastPlacedCell(null);
    },
    [difficulty]
  );

  const handlePlaceNumber = useCallback(
    (row, col, num) => {
      if (gameStatus !== "playing" || isPaused) return;
      if (row === null || col === null) return;
      if (initialPuzzle[row][col] !== 0) return;

      if (notesMode) {
        if (grid[row][col] !== 0) return;
        const nextNotes = cloneNoteGrid(noteGrid);
        if (num === 0) {
          nextNotes[row][col] = [];
        } else if (nextNotes[row][col].includes(num)) {
          nextNotes[row][col] = nextNotes[row][col].filter((n) => n !== num);
        } else {
          nextNotes[row][col] = [...nextNotes[row][col], num].sort(
            (a, b) => a - b
          );
        }
        setNoteGrid(nextNotes);
        pushHistory(grid, nextNotes);
        return;
      }

      if (grid[row][col] === num) return;

      const nextGrid = cloneGrid(grid);
      nextGrid[row][col] = num;

      let nextNotes = cloneNoteGrid(noteGrid);
      if (num !== 0 && num === solution[row][col]) {
        nextNotes = clearRelatedNotes(nextNotes, row, col, num);
      } else if (num !== 0) {
        nextNotes[row][col] = [];
      }

      setGrid(nextGrid);
      setNoteGrid(nextNotes);
      pushHistory(nextGrid, nextNotes);
      setLastPlacedCell({ row, col, key: Date.now() });

      if (num !== 0 && num !== solution[row][col]) {
        const nextMistakes = mistakes + 1;
        setMistakes(nextMistakes);
        if (mistakeLimitEnabled && nextMistakes >= MAX_MISTAKES) {
          setGameStatus("lost");
          setStats((prev) => ({
            ...prev,
            gamesPlayed: prev.gamesPlayed + 1,
            currentStreak: 0,
          }));
          return;
        }
      }

      if (isBoardSolved(nextGrid, solution)) {
        setGameStatus("won");
        recordWin(timer, difficulty);
      }
    },
    [
      gameStatus,
      isPaused,
      initialPuzzle,
      notesMode,
      grid,
      noteGrid,
      solution,
      mistakes,
      mistakeLimitEnabled,
      pushHistory,
      recordWin,
      timer,
      difficulty,
    ]
  );

  const handleUndo = useCallback(() => {
    if (currentStep > 0 && gameStatus === "playing" && !isPaused) {
      const prevStep = currentStep - 1;
      setCurrentStep(prevStep);
      setGrid(cloneGrid(history[prevStep].grid));
      setNoteGrid(cloneNoteGrid(history[prevStep].noteGrid));
    }
  }, [currentStep, gameStatus, isPaused, history]);

  const handleRedo = useCallback(() => {
    if (
      currentStep < history.length - 1 &&
      gameStatus === "playing" &&
      !isPaused
    ) {
      const nextStep = currentStep + 1;
      setCurrentStep(nextStep);
      setGrid(cloneGrid(history[nextStep].grid));
      setNoteGrid(cloneNoteGrid(history[nextStep].noteGrid));
    }
  }, [currentStep, history, gameStatus, isPaused]);

  const handleHint = useCallback(() => {
    if (gameStatus !== "playing" || isPaused || hintsLeft <= 0) return;

    let target = null;
    if (
      selectedCell.row !== null &&
      selectedCell.col !== null &&
      grid[selectedCell.row][selectedCell.col] !==
        solution[selectedCell.row][selectedCell.col]
    ) {
      target = [selectedCell.row, selectedCell.col];
    } else {
      const candidates = [];
      for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
          if (grid[r][c] !== solution[r][c]) candidates.push([r, c]);
        }
      }
      if (candidates.length === 0) return;
      target = candidates[Math.floor(Math.random() * candidates.length)];
    }

    const [r, c] = target;
    const correctNum = solution[r][c];
    const nextGrid = cloneGrid(grid);
    nextGrid[r][c] = correctNum;
    const nextNotes = clearRelatedNotes(noteGrid, r, c, correctNum);

    setGrid(nextGrid);
    setNoteGrid(nextNotes);
    setSelectedCell({ row: r, col: c });
    setHintsLeft((h) => h - 1);
    pushHistory(nextGrid, nextNotes);
    setLastPlacedCell({ row: r, col: c, key: Date.now() });

    if (isBoardSolved(nextGrid, solution)) {
      setGameStatus("won");
      recordWin(timer, difficulty);
    }
  }, [
    gameStatus,
    isPaused,
    hintsLeft,
    selectedCell,
    grid,
    solution,
    noteGrid,
    pushHistory,
    recordWin,
    timer,
    difficulty,
  ]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (activeModal) {
        if (e.key === "Escape") setActiveModal(null);
        return;
      }

      if (e.key === "p" || e.key === "P") {
        if (gameStatus === "playing") setIsPaused((p) => !p);
        return;
      }

      if (isPaused || gameStatus !== "playing") return;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        handleUndo();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "y") {
        e.preventDefault();
        handleRedo();
        return;
      }

      if (e.key === "n" || e.key === "N") {
        setNotesMode((n) => !n);
        return;
      }

      if (
        ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)
      ) {
        e.preventDefault();
        setSelectedCell((prev) => {
          const r = prev.row === null ? 0 : prev.row;
          const c = prev.col === null ? 0 : prev.col;
          if (e.key === "ArrowUp") return { row: (r + 8) % 9, col: c };
          if (e.key === "ArrowDown") return { row: (r + 1) % 9, col: c };
          if (e.key === "ArrowLeft") return { row: r, col: (c + 8) % 9 };
          if (e.key === "ArrowRight") return { row: r, col: (c + 1) % 9 };
          return prev;
        });
        return;
      }

      if (selectedCell.row !== null && selectedCell.col !== null) {
        if (e.key >= "1" && e.key <= "9") {
          handlePlaceNumber(
            selectedCell.row,
            selectedCell.col,
            parseInt(e.key, 10)
          );
        } else if (
          e.key === "Backspace" ||
          e.key === "Delete" ||
          e.key === "0"
        ) {
          handlePlaceNumber(selectedCell.row, selectedCell.col, 0);
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    activeModal,
    gameStatus,
    isPaused,
    selectedCell,
    handlePlaceNumber,
    handleUndo,
    handleRedo,
  ]);

  const selectedValue =
    selectedCell.row !== null && selectedCell.col !== null
      ? grid[selectedCell.row][selectedCell.col]
      : 0;

  return (
    <div className={`sudoku-app theme-${theme}`}>
      <div className="sudoku-shell">
        <SudokuHeader
          theme={theme}
          onToggleTheme={() =>
            setTheme((t) => (t === "light" ? "dark" : "light"))
          }
          onOpenModal={setActiveModal}
        />

        <StatusBar
          difficulty={difficulty}
          onSelectDifficulty={startNewGame}
          mistakes={mistakes}
          maxMistakes={MAX_MISTAKES}
          mistakeLimitEnabled={mistakeLimitEnabled}
          timer={timer}
          formatTime={formatTime}
          isPaused={isPaused}
          gameStatus={gameStatus}
          onTogglePause={() =>
            gameStatus === "playing" && setIsPaused((p) => !p)
          }
        />

        <main className="game-workspace">
          <SudokuBoard
            grid={grid}
            noteGrid={noteGrid}
            initialPuzzle={initialPuzzle}
            solution={solution}
            selectedCell={selectedCell}
            selectedValue={selectedValue}
            lastPlacedCell={lastPlacedCell}
            isPaused={isPaused}
            gameStatus={gameStatus}
            difficulty={difficulty}
            timer={timer}
            mistakes={mistakes}
            maxMistakes={MAX_MISTAKES}
            formatTime={formatTime}
            onSelectCell={setSelectedCell}
            onResume={() => setIsPaused(false)}
            onNewGame={() => startNewGame(difficulty)}
            onContinueAnyway={() => {
              setMistakeLimitEnabled(false);
              setGameStatus("playing");
            }}
          />

          <ControlPanel
            canUndo={currentStep > 0}
            canRedo={currentStep < history.length - 1}
            hasSelection={selectedCell.row !== null}
            notesMode={notesMode}
            hintsLeft={hintsLeft}
            isPaused={isPaused}
            gameStatus={gameStatus}
            remainingCounts={remainingCounts}
            selectedValue={selectedValue}
            difficulty={difficulty}
            onUndo={handleUndo}
            onRedo={handleRedo}
            onErase={() =>
              handlePlaceNumber(selectedCell.row, selectedCell.col, 0)
            }
            onToggleNotes={() => setNotesMode((n) => !n)}
            onHint={handleHint}
            onNumberClick={(num) =>
              handlePlaceNumber(selectedCell.row, selectedCell.col, num)
            }
            onNewGame={() => startNewGame(difficulty)}
          />
        </main>
      </div>

      <SudokuModals
        activeModal={activeModal}
        stats={stats}
        formatTime={formatTime}
        onClose={() => setActiveModal(null)}
      />
    </div>
  );
}

export default Sudoku;
