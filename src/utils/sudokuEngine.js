// Sudoku puzzle generator, solver, and helper utilities

export const DIFFICULTIES = {
  easy: { label: 'Easy', clues: 42 },
  medium: { label: 'Medium', clues: 34 },
  hard: { label: 'Hard', clues: 28 },
  expert: { label: 'Expert', clues: 23 },
};

export const createEmptyGrid = () =>
  Array.from({ length: 9 }, () => Array(9).fill(0));

export const createEmptyNoteGrid = () =>
  Array.from({ length: 9 }, () => Array.from({ length: 9 }, () => []));

export const cloneGrid = (grid) => grid.map((row) => [...row]);

export const cloneNoteGrid = (noteGrid) =>
  noteGrid.map((row) => row.map((cell) => [...cell]));

const shuffle = (arr) => {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

export const isValidPlacement = (grid, row, col, num) => {
  for (let i = 0; i < 9; i++) {
    if (i !== col && grid[row][i] === num) return false;
    if (i !== row && grid[i][col] === num) return false;
  }
  const boxRow = Math.floor(row / 3) * 3;
  const boxCol = Math.floor(col / 3) * 3;
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      const rr = boxRow + r;
      const cc = boxCol + c;
      if ((rr !== row || cc !== col) && grid[rr][cc] === num) {
        return false;
      }
    }
  }
  return true;
};

const fillBoard = (grid) => {
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (grid[r][c] === 0) {
        const nums = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]);
        for (const num of nums) {
          if (isValidPlacement(grid, r, c, num)) {
            grid[r][c] = num;
            if (fillBoard(grid)) return true;
            grid[r][c] = 0;
          }
        }
        return false;
      }
    }
  }
  return true;
};

// Counts solutions up to `limit` (used to ensure unique solution)
const countSolutions = (grid, limit = 2) => {
  let count = 0;

  const solve = () => {
    if (count >= limit) return;

    let bestCell = null;
    let bestCandidates = null;

    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        if (grid[r][c] === 0) {
          const candidates = [];
          for (let n = 1; n <= 9; n++) {
            if (isValidPlacement(grid, r, c, n)) candidates.push(n);
          }
          if (candidates.length === 0) return;
          if (!bestCandidates || candidates.length < bestCandidates.length) {
            bestCell = [r, c];
            bestCandidates = candidates;
            if (candidates.length === 1) break;
          }
        }
      }
      if (bestCandidates && bestCandidates.length === 1) break;
    }

    if (!bestCell) {
      count++;
      return;
    }

    const [row, col] = bestCell;
    for (const num of bestCandidates) {
      grid[row][col] = num;
      solve();
      grid[row][col] = 0;
      if (count >= limit) return;
    }
  };

  solve();
  return count;
};

/**
 * Generates a fresh Sudoku puzzle and its unique solution for a given difficulty.
 */
export const generatePuzzle = (difficultyKey = 'medium') => {
  const config = DIFFICULTIES[difficultyKey] || DIFFICULTIES.medium;
  const solution = createEmptyGrid();
  fillBoard(solution);

  const puzzle = cloneGrid(solution);
  const positions = shuffle(
    Array.from({ length: 81 }, (_, idx) => [Math.floor(idx / 9), idx % 9])
  );

  let cluesRemaining = 81;
  for (const [r, c] of positions) {
    if (cluesRemaining <= config.clues) break;

    const backup = puzzle[r][c];
    puzzle[r][c] = 0;

    const checkGrid = cloneGrid(puzzle);
    if (countSolutions(checkGrid, 2) !== 1) {
      puzzle[r][c] = backup;
    } else {
      cluesRemaining--;
    }
  }

  return { puzzle, solution };
};

export const isBoardSolved = (grid, solution) => {
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (grid[r][c] === 0 || grid[r][c] !== solution[r][c]) {
        return false;
      }
    }
  }
  return true;
};

export const getRemainingCounts = (grid) => {
  const counts = { 1: 9, 2: 9, 3: 9, 4: 9, 5: 9, 6: 9, 7: 9, 8: 9, 9: 9 };
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const val = grid[r][c];
      if (val >= 1 && val <= 9) {
        counts[val] = Math.max(0, counts[val] - 1);
      }
    }
  }
  return counts;
};

/**
 * Removes `num` from candidate notes in the same row, column, and 3x3 box.
 */
export const clearRelatedNotes = (noteGrid, row, col, num) => {
  const next = cloneNoteGrid(noteGrid);
  next[row][col] = [];
  const boxRow = Math.floor(row / 3) * 3;
  const boxCol = Math.floor(col / 3) * 3;

  for (let i = 0; i < 9; i++) {
    next[row][i] = next[row][i].filter((n) => n !== num);
    next[i][col] = next[i][col].filter((n) => n !== num);
  }
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      next[boxRow + r][boxCol + c] = next[boxRow + r][boxCol + c].filter(
        (n) => n !== num
      );
    }
  }
  return next;
};
