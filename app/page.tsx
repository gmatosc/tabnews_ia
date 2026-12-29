'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import dynamic from 'next/dynamic';
import styles from './page.module.css';

const Confetti = dynamic(() => import('react-confetti'), {
  ssr: false,
  loading: () => null,
});

const GRID_WIDTH = 10;
const GRID_HEIGHT = 20;
const CELL_SIZE = 20;

const TETRIS_PIECES = [
  { shape: [[1, 1, 1, 1]], color: '#00f0f1' }, // I
  { shape: [[1, 1], [1, 1]], color: '#f0e040' }, // O
  { shape: [[0, 1, 0], [1, 1, 1]], color: '#a040f0' }, // T
  { shape: [[1, 0, 0], [1, 1, 1]], color: '#ff9800' }, // L
  { shape: [[0, 0, 1], [1, 1, 1]], color: '#0066ff' }, // J
  { shape: [[0, 1, 1], [1, 1, 0]], color: '#00ff00' }, // S
  { shape: [[1, 1, 0], [0, 1, 1]], color: '#ff0000' }, // Z
];

interface Piece {
  x: number;
  y: number;
  shape: number[][];
  color: string;
}

export default function Home() {
  const [windowSize, setWindowSize] = useState({ width: 0, height: 0 });
  const [grid, setGrid] = useState<string[][]>(
    Array(GRID_HEIGHT).fill(null).map(() => Array(GRID_WIDTH).fill(''))
  );
  const [currentPiece, setCurrentPiece] = useState<Piece | null>(null);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const gameLoopRef = useRef<NodeJS.Timeout | undefined>(undefined);
  const [gameRunning, setGameRunning] = useState(true);

  // Store game state in ref to avoid closure issues
  const gameStateRef = useRef({ currentPiece, gameRunning, grid });
  useEffect(() => {
    gameStateRef.current = { currentPiece, gameRunning, grid };
  }, [currentPiece, gameRunning, grid]);

  useEffect(() => {
    setWindowSize({
      width: typeof window !== 'undefined' ? window.innerWidth : 0,
      height: typeof window !== 'undefined' ? window.innerHeight : 0,
    });

    const handleResize = () => {
      setWindowSize({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const spawnPiece = () => {
    const piece = TETRIS_PIECES[Math.floor(Math.random() * TETRIS_PIECES.length)];
    return {
      x: Math.floor(GRID_WIDTH / 2) - 1,
      y: 0,
      shape: piece.shape,
      color: piece.color,
    };
  };

  useEffect(() => {
    if (!currentPiece && gameRunning) {
      setCurrentPiece(spawnPiece());
    }
  }, [currentPiece, gameRunning]);

  const canMovePiece = (piece: Piece, newX: number, newY: number) => {
    for (let y = 0; y < piece.shape.length; y++) {
      for (let x = 0; x < piece.shape[y].length; x++) {
        if (piece.shape[y][x]) {
          const gridX = newX + x;
          const gridY = newY + y;

          if (gridX < 0 || gridX >= GRID_WIDTH || gridY >= GRID_HEIGHT) {
            return false;
          }

          if (gridY >= 0 && grid[gridY] && grid[gridY][gridX]) {
            return false;
          }
        }
      }
    }
    return true;
  };

  const placePiece = (piece: Piece) => {
    const newGrid = grid.map(row => [...row]);
    
    for (let y = 0; y < piece.shape.length; y++) {
      for (let x = 0; x < piece.shape[y].length; x++) {
        if (piece.shape[y][x]) {
          const gridY = piece.y + y;
          const gridX = piece.x + x;

          if (gridY >= 0 && gridY < GRID_HEIGHT && gridX >= 0 && gridX < GRID_WIDTH) {
            newGrid[gridY][gridX] = piece.color;
          }
        }
      }
    }

    // Check for completed lines
    let linesCleared = 0;
    for (let y = GRID_HEIGHT - 1; y >= 0; y--) {
      if (newGrid[y].every(cell => cell !== '')) {
        newGrid.splice(y, 1);
        newGrid.unshift(Array(GRID_WIDTH).fill(''));
        linesCleared++;
        y++;
      }
    }

    setScore(prev => prev + linesCleared * 100);
    setGrid(newGrid);
    return newGrid;
  };

  useEffect(() => {
    if (!gameRunning || !currentPiece) return;

    gameLoopRef.current = setInterval(() => {
      const { currentPiece: piece, gameRunning: running, grid: currentGrid } = gameStateRef.current;
      
      if (!piece || !running) return;

      const newPiece = { ...piece, y: piece.y + 1 };

      if (canMovePiece(newPiece, piece.x, piece.y + 1)) {
        setCurrentPiece(newPiece);
      } else {
        // Place piece
        placePiece(piece);
        
        // Check if game over
        if (piece.y <= 1) {
          setGameOver(true);
          setGameRunning(false);
          return;
        }

        setCurrentPiece(null);
      }
    }, 500);

    return () => clearInterval(gameLoopRef.current);
  }, [gameRunning]);

  const handleKeyPress = useCallback((e: KeyboardEvent) => {
    const { currentPiece, gameRunning } = gameStateRef.current;
    if (!currentPiece || !gameRunning) return;

    switch (e.key) {
      case 'ArrowLeft':
        e.preventDefault();
        if (canMovePiece(currentPiece, currentPiece.x - 1, currentPiece.y)) {
          setCurrentPiece({ ...currentPiece, x: currentPiece.x - 1 });
        }
        break;
      case 'ArrowRight':
        e.preventDefault();
        if (canMovePiece(currentPiece, currentPiece.x + 1, currentPiece.y)) {
          setCurrentPiece({ ...currentPiece, x: currentPiece.x + 1 });
        }
        break;
      case 'ArrowDown':
        e.preventDefault();
        if (canMovePiece(currentPiece, currentPiece.x, currentPiece.y + 1)) {
          setCurrentPiece({ ...currentPiece, y: currentPiece.y + 1 });
        }
        break;
      case ' ':
        e.preventDefault();
        setGameRunning(!gameRunning);
        break;
    }
  }, []);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [handleKeyPress]);

  return (
    <main className={styles.tetrisContainer}>
      <Confetti width={windowSize.width} height={windowSize.height} />
      
      <div className={styles.tetrisWrapper}>
        <div className={styles.tetrisInfo}>
          <h1>TabNews Tetris</h1>
          <p className={styles.score}>Pontuação: {score}</p>
          <div className={styles.controls}>
            <p>⬅️ Esquerda</p>
            <p>➡️ Direita</p>
            <p>⬇️ Desce</p>
            <p>ESPAÇO Pausa</p>
          </div>
          {gameOver && (
            <div className={styles.gameOverOverlay}>
              <div className={styles.gameOverContent}>
                <h2>Game Over!</h2>
                <p>Pontuação Final: {score}</p>
                <button 
                  onClick={() => {
                    setGrid(Array(GRID_HEIGHT).fill(null).map(() => Array(GRID_WIDTH).fill('')));
                    setScore(0);
                    setGameOver(false);
                    setGameRunning(true);
                    setCurrentPiece(spawnPiece());
                  }}
                  className={styles.restartButton}
                >
                  Jogar Novamente
                </button>
              </div>
            </div>
          )}
        </div>

        <div 
          className={styles.tetrisGame}
          style={{
            width: GRID_WIDTH * CELL_SIZE,
            height: GRID_HEIGHT * CELL_SIZE,
          }}
        >
          {/* Grid */}
          {grid.map((row, y) => (
            row.map((cell, x) => (
              <div
                key={`${x}-${y}`}
                className={styles.tetrisCell}
                style={{
                  left: x * CELL_SIZE,
                  top: y * CELL_SIZE,
                  width: CELL_SIZE,
                  height: CELL_SIZE,
                  backgroundColor: cell || '#1a1a1a',
                  border: '1px solid #333',
                }}
              />
            ))
          ))}

          {/* Current piece */}
          {currentPiece && gameRunning && currentPiece.shape.map((row, y) => (
            row.map((cell, x) => {
              if (!cell) return null;
              return (
                <div
                  key={`piece-${x}-${y}`}
                  className={styles.tetrisPiece}
                  style={{
                    left: (currentPiece.x + x) * CELL_SIZE,
                    top: (currentPiece.y + y) * CELL_SIZE,
                    width: CELL_SIZE,
                    height: CELL_SIZE,
                    backgroundColor: currentPiece.color,
                    border: '1px solid rgba(255, 255, 255, 0.3)',
                  }}
                />
              );
            })
          ))}
        </div>
      </div>
    </main>
  );
}
