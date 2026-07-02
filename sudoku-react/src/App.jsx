import React, { useState, useEffect } from 'react';
import { CONSTANT } from './constants';
import { generateSudoku } from './sudokuEngine';
import './style.css'; 

export default function App() {
    const [gameState, setGameState] = useState('start');
    const [playerName, setPlayerName] = useState('');
    const [levelIndex, setLevelIndex] = useState(0);
    const [timer, setTimer] = useState(0);
    
    const [answerKey, setAnswerKey] = useState(null);
    const [grid, setGrid] = useState(null);
    const [initialGrid, setInitialGrid] = useState(null);
    const [selectedCell, setSelectedCell] = useState(null);
    
    // Initialize Dark Mode from localStorage or default to false
    const [darkMode, setDarkMode] = useState(() => {
        const savedMode = localStorage.getItem('darkmode');
        return savedMode ? JSON.parse(savedMode) : false;
    });

    // Check for a saved game on initial load
    const [hasSavedGame, setHasSavedGame] = useState(false);

    useEffect(() => {
        const savedGame = localStorage.getItem('sudoku_game');
        if (savedGame) setHasSavedGame(true);
        
        // Update document theme color based on dark mode
        document.querySelector('meta[name="theme-color"]')?.setAttribute('content', darkMode ? '#1a1a2e' : '#fff');
    }, [darkMode]);

    // Timer logic
    useEffect(() => {
        let interval = null;
        if (gameState === 'playing') {
            interval = setInterval(() => setTimer(t => t + 1), 1000);
        } else {
            clearInterval(interval);
        }
        return () => clearInterval(interval);
    }, [gameState]);

    // Save game state whenever grid or timer changes while playing/paused
    useEffect(() => {
        if ((gameState === 'playing' || gameState === 'paused') && grid) {
            const gameData = {
                playerName, levelIndex, timer, answerKey, grid, initialGrid
            };
            localStorage.setItem('sudoku_game', JSON.stringify(gameData));
            setHasSavedGame(true);
        }
    }, [grid, timer, gameState, playerName, levelIndex, answerKey, initialGrid]);

    // Save Dark Mode preference
    useEffect(() => {
        localStorage.setItem('darkmode', JSON.stringify(darkMode));
    }, [darkMode]);


    const formatTime = (sec) => new Date(sec * 1000).toISOString().substr(14, 5);

    const startGame = (isContinuing = false) => {
        if (isContinuing) {
            const savedGame = JSON.parse(localStorage.getItem('sudoku_game'));
            if (savedGame) {
                setPlayerName(savedGame.playerName);
                setLevelIndex(savedGame.levelIndex);
                setTimer(savedGame.timer);
                setAnswerKey(savedGame.answerKey);
                setGrid(savedGame.grid);
                setInitialGrid(savedGame.initialGrid);
            }
        } else {
            if (!playerName.trim()) return alert("Please enter your name");
            const { original, puzzle } = generateSudoku(levelIndex);
            setAnswerKey(original);
            setGrid(puzzle.map(row => [...row]));
            setInitialGrid(puzzle.map(row => [...row])); 
            setTimer(0);
        }
        
        setSelectedCell(null);
        setGameState('playing');
    };

    const handleCellClick = (r, c) => {
        if (initialGrid[r][c] === CONSTANT.UNASSIGNED) {
            setSelectedCell({ r, c });
        }
    };

    const handleNumberInput = (num) => {
        if (!selectedCell || gameState !== 'playing') return;
        const { r, c } = selectedCell;
        
        const newGrid = grid.map(row => [...row]);
        newGrid[r][c] = num;
        setGrid(newGrid);

        if (checkWin(newGrid, answerKey)) {
            setGameState('result');
            localStorage.removeItem('sudoku_game'); // Clear save on win
            setHasSavedGame(false);
        }
    };

    const checkWin = (currentGrid, answer) => {
        return currentGrid.every((row, r) => 
            row.every((val, c) => val === answer[r][c])
        );
    };

    const handleNewGameFromPause = () => {
        localStorage.removeItem('sudoku_game');
        setHasSavedGame(false);
        setGameState('start');
    }

    return (
        <div className={`main ${darkMode ? 'dark' : 'light'}`}>
            <nav>
                <div className="nav-container">
                    <span className="nav-logo">Sudoku</span>
                    <div className="dark-mode-toggle" onClick={() => setDarkMode(!darkMode)} style={{ cursor: 'pointer' }}>
                        <i className={`bx ${darkMode ? 'bxs-sun' : 'bxs-moon'}`}></i>
                    </div>
                </div>
            </nav>

            {gameState === 'start' && (
                <div className="start-screen active">
                    <input 
                        className="input-name"
                        placeholder="Your name" 
                        value={playerName} 
                        onChange={(e) => setPlayerName(e.target.value)} 
                    />
                    <div className="btn" onClick={() => setLevelIndex((prev) => (prev + 1) % 6)}>
                        {CONSTANT.LEVEL_NAME[levelIndex]}
                    </div>
                    {hasSavedGame && (
                        <div className="btn" onClick={() => startGame(true)}>Continue</div>
                    )}
                    <div className="btn btn-blue" onClick={() => startGame(false)}>New Game</div>
                </div>
            )}

            {(gameState === 'playing' || gameState === 'paused') && (
                <div className={`main-game ${gameState === 'playing' ? 'active' : ''}`}>
                    <div className="main-game-info">
                        <div className="main-game-info-box main-game-info-name">
                            <span>{playerName}</span>
                        </div>
                        <div className="main-game-info-box main-game-info-level">
                            <span>{CONSTANT.LEVEL_NAME[levelIndex]}</span>
                        </div>
                    </div>

                    <div className="main-game-info-box main-game-info-time">
                        <span>{formatTime(timer)}</span>
                        <div className="pause-btn" onClick={() => setGameState('paused')}>
                            <i className="bx bx-pause"></i>
                        </div>
                    </div>

                    <div className="main-sudoku-grid">
                        {grid.map((row, r) => row.map((val, c) => {
                            const isSelected = selectedCell?.r === r && selectedCell?.c === c;
                            const isOriginal = initialGrid[r][c] !== CONSTANT.UNASSIGNED;
                            const isError = val !== CONSTANT.UNASSIGNED && !isOriginal && val !== answerKey[r][c];

                            return (
                                <div 
                                    key={`${r}-${c}`}
                                    className={`main-grid-cell ${isOriginal ? 'filled' : ''} ${isSelected ? 'selected' : ''} ${isError ? 'err' : ''}`}
                                    onClick={() => handleCellClick(r, c)}
                                >
                                    {val !== 0 ? val : ''}
                                </div>
                            );
                        }))}
                    </div>

                    <div className="numbers">
                        {CONSTANT.NUMBERS.map(num => (
                            <div key={num} className="number" onClick={() => handleNumberInput(num)}>
                                {num}
                            </div>
                        ))}
                        <div className="delete" onClick={() => handleNumberInput(0)}>X</div>
                    </div>
                </div>
            )}

            {gameState === 'paused' && (
                <div className="pause-screen active">
                    <div className="btn btn-blue" onClick={() => setGameState('playing')}>Resume</div>
                    <div className="btn" onClick={handleNewGameFromPause}>New game</div>
                </div>
            )}

            {gameState === 'result' && (
                <div className="result-screen active">
                    <div className="congrate">Completed!</div>
                    <div className="info">Time</div>
                    <div id="result-time">{formatTime(timer)}</div>
                    <div className="btn btn-blue" onClick={() => setGameState('start')}>New Game</div>
                </div>
            )}
        </div>
    );
}