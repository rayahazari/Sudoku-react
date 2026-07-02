import { CONSTANT } from './constants';

const newGrid = (size) => Array.from({ length: size }, () => Array(size).fill(CONSTANT.UNASSIGNED));

const isSafe = (grid, row, col, value) => {
    for (let i = 0; i < CONSTANT.GRID_SIZE; i++) {
        if (grid[row][i] === value || grid[i][col] === value) return false;
    }
    let boxRow = row - (row % 3);
    let boxCol = col - (col % 3);
    for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
            if (grid[boxRow + r][boxCol + c] === value) return false;
        }
    }
    return true;
};

const findUnassignedPos = (grid, pos) => {
    for (let r = 0; r < CONSTANT.GRID_SIZE; r++) {
        for (let c = 0; c < CONSTANT.GRID_SIZE; c++) {
            if (grid[r][c] === CONSTANT.UNASSIGNED) {
                pos.row = r; pos.col = c;
                return true;
            }
        }
    }
    return false;
};

const shuffleArray = (arr) => arr.sort(() => Math.random() - 0.5);

export const sudokuCreate = (grid) => {
    let pos = { row: -1, col: -1 };
    if (!findUnassignedPos(grid, pos)) return true;

    let numbers = shuffleArray([...CONSTANT.NUMBERS]);
    
    for (let num of numbers) {
        if (isSafe(grid, pos.row, pos.col, num)) {
            grid[pos.row][pos.col] = num;
            if (sudokuCreate(grid)) return true;
            grid[pos.row][pos.col] = CONSTANT.UNASSIGNED;
        }
    }
    return false;
};

const removeCells = (grid, level) => {
    let res = grid.map(row => [...row]); 
    let attempts = level;
    while (attempts > 0) {
        let r = Math.floor(Math.random() * 9);
        let c = Math.floor(Math.random() * 9);
        if (res[r][c] !== 0) {
            res[r][c] = CONSTANT.UNASSIGNED;
            attempts--;
        }
    }
    return res;
};

export const generateSudoku = (levelIndex) => {
    const grid = newGrid(CONSTANT.GRID_SIZE);
    sudokuCreate(grid);
    const puzzle = removeCells(grid, CONSTANT.LEVEL[levelIndex]);
    return { original: grid, puzzle: puzzle };
};