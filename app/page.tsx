'use client';

import { useEffect, useState, useRef, useCallback, useMemo } from 'react';
import dynamic from 'next/dynamic';
import styles from './page.module.css';

const Confetti = dynamic(() => import('react-confetti'), {
  ssr: false,
  loading: () => null,
});

const GRID_WIDTH = 10;
const GRID_HEIGHT = 20;
const CELL_SIZE = 20;
const PLAYER_GRID = `${GRID_WIDTH}x${GRID_HEIGHT}`;
const ENEMY_GRID = `${GRID_WIDTH}x${GRID_HEIGHT}`;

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

interface GameState {
  grid: string[][];
  currentPiece: Piece | null;
  score: number;
  gameOver: boolean;
  gameRunning: boolean;
  lines: number;
}

// Utility function to rotate a piece
const rotatePiece = (shape: number[][]): number[][] => {
  const n = shape.length;
  const rotated = Array(shape[0].length)
    .fill(null)
    .map(() => Array(n).fill(0));
  
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < shape[i].length; j++) {
      rotated[j][n - 1 - i] = shape[i][j];
    }
  }
  
  return rotated;
};

// Enemy AI for opponent
class TetrisAI {
  private difficulty: number; // 0-1
  
  constructor(difficulty: number = 0.5) {
    this.difficulty = Math.min(Math.max(difficulty, 0), 1);
  }

  makeMove(): 'left' | 'right' | 'rotate' | 'down' | 'none' {
    const random = Math.random();
    
    // Easier: more random, less strategic
    if (random < this.difficulty * 0.3) {
      return 'left';
    } else if (random < this.difficulty * 0.6) {
      return 'right';
    } else if (random < this.difficulty * 0.8) {
      return 'rotate';
    } else if (random < this.difficulty) {
      return 'down';
    }
    
    return 'none';
  }
}

export default function Home() {
  const [windowSize, setWindowSize] = useState({ width: 0, height: 0 });
  
  // Player state
  const [playerGame, setPlayerGame] = useState<GameState>({
    grid: Array(GRID_HEIGHT).fill(null).map(() => Array(GRID_WIDTH).fill('')),
    currentPiece: null,
    score: 0,
    gameOver: false,
    gameRunning: true,
    lines: 0,
  });

  // Enemy state
  const [enemyGame, setEnemyGame] = useState<GameState>({
    grid: Array(GRID_HEIGHT).fill(null).map(() => Array(GRID_WIDTH).fill('')),
    currentPiece: null,
    score: 0,
    gameOver: false,
    gameRunning: true,
    lines: 0,
  });

  const gameStateRef = useRef({
    playerCurrentPiece: playerGame.currentPiece,
    playerGameRunning: playerGame.gameRunning,
    playerGrid: playerGame.grid,
    enemyCurrentPiece: enemyGame.currentPiece,
    enemyGameRunning: enemyGame.gameRunning,
    enemyGrid: enemyGame.grid,
  });

  const aiRef = useRef(new TetrisAI(0.4)); // Medium difficulty
  const playerGameLoopRef = useRef<NodeJS.Timeout | undefined>(undefined);
  const enemyGameLoopRef = useRef<NodeJS.Timeout | undefined>(undefined);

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

  useEffect(() => {
    gameStateRef.current = {
      playerCurrentPiece: playerGame.currentPiece,
      playerGameRunning: playerGame.gameRunning,
      playerGrid: playerGame.grid,
      enemyCurrentPiece: enemyGame.currentPiece,
      enemyGameRunning: enemyGame.gameRunning,
      enemyGrid: enemyGame.grid,
    };
  }, [playerGame, enemyGame]);

  const spawnPiece = useCallback(() => {
    const piece = TETRIS_PIECES[Math.floor(Math.random() * TETRIS_PIECES.length)];
    return {
      x: Math.floor(GRID_WIDTH / 2) - 1,
      y: 0,
      shape: piece.shape,
      color: piece.color,
    };
  }, []);

  const canMovePiece = useCallback(
    (piece: Piece, newX: number, newY: number, grid: string[][]) => {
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
    },
    []
  );

  const placePiece = useCallback(
    (piece: Piece, grid: string[][], setGameState: any) => {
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

      let linesCleared = 0;
      for (let y = GRID_HEIGHT - 1; y >= 0; y--) {
        if (newGrid[y].every(cell => cell !== '')) {
          newGrid.splice(y, 1);
          newGrid.unshift(Array(GRID_WIDTH).fill(''));
          linesCleared++;
          y++;
        }
      }

      setGameState((prev: GameState) => ({
        ...prev,
        grid: newGrid,
        score: prev.score + linesCleared * 100,
        lines: prev.lines + linesCleared,
      }));

      return linesCleared;
    },
    []
  );

  // Player key handler with rotation
  const handlePlayerKeyPress = useCallback((e: KeyboardEvent) => {
    const { playerCurrentPiece, playerGameRunning } = gameStateRef.current;
    if (!playerCurrentPiece || !playerGameRunning) return;

    switch (e.key) {
      case 'ArrowLeft':
        e.preventDefault();
        setPlayerGame(prev => {
          if (canMovePiece(prev.currentPiece!, prev.currentPiece!.x - 1, prev.currentPiece!.y, prev.grid)) {
            return { ...prev, currentPiece: { ...prev.currentPiece!, x: prev.currentPiece!.x - 1 } };
          }
          return prev;
        });
        break;
      case 'ArrowRight':
        e.preventDefault();
        setPlayerGame(prev => {
          if (canMovePiece(prev.currentPiece!, prev.currentPiece!.x + 1, prev.currentPiece!.y, prev.grid)) {
            return { ...prev, currentPiece: { ...prev.currentPiece!, x: prev.currentPiece!.x + 1 } };
          }
          return prev;
        });
        break;
      case 'ArrowDown':
        e.preventDefault();
        setPlayerGame(prev => {
          if (canMovePiece(prev.currentPiece!, prev.currentPiece!.x, prev.currentPiece!.y + 1, prev.grid)) {
            return { ...prev, currentPiece: { ...prev.currentPiece!, y: prev.currentPiece!.y + 1 } };
          }
          return prev;
        });
        break;
      case ' ':
        e.preventDefault();
        // Rotate
        setPlayerGame(prev => {
          if (!prev.currentPiece) return prev;
          const rotated = rotatePiece(prev.currentPiece.shape);
          if (canMovePiece({ ...prev.currentPiece, shape: rotated }, prev.currentPiece.x, prev.currentPiece.y, prev.grid)) {
            return { ...prev, currentPiece: { ...prev.currentPiece, shape: rotated } };
          }
          return prev;
        });
        break;
      case 'p':
      case 'P':
        setPlayerGame(prev => ({ ...prev, gameRunning: !prev.gameRunning }));
        break;
    }
  }, [canMovePiece]);

  useEffect(() => {
    window.addEventListener('keydown', handlePlayerKeyPress);
    return () => window.removeEventListener('keydown', handlePlayerKeyPress);
  }, [handlePlayerKeyPress]);

  // Spawn pieces when needed
  useEffect(() => {
    if (!playerGame.currentPiece && playerGame.gameRunning) {
      setPlayerGame(prev => ({ ...prev, currentPiece: spawnPiece() }));
    }
  }, [playerGame.currentPiece, playerGame.gameRunning, spawnPiece]);

  useEffect(() => {
    if (!enemyGame.currentPiece && enemyGame.gameRunning) {
      setEnemyGame(prev => ({ ...prev, currentPiece: spawnPiece() }));
    }
  }, [enemyGame.currentPiece, enemyGame.gameRunning, spawnPiece]);

  // Player game loop
  useEffect(() => {
    if (!playerGame.gameRunning || !playerGame.currentPiece) return;

    playerGameLoopRef.current = setInterval(() => {
      setPlayerGame(prev => {
        if (!prev.currentPiece || !prev.gameRunning) return prev;

        const newPiece = { ...prev.currentPiece, y: prev.currentPiece.y + 1 };

        if (canMovePiece(newPiece, prev.currentPiece.x, prev.currentPiece.y + 1, prev.grid)) {
          return { ...prev, currentPiece: newPiece };
        } else {
          placePiece(prev.currentPiece, prev.grid, setPlayerGame);
          
          if (prev.currentPiece.y <= 1) {
            return { ...prev, gameOver: true, gameRunning: false };
          }

          return { ...prev, currentPiece: null };
        }
      });
    }, 400);

    return () => clearInterval(playerGameLoopRef.current);
  }, [playerGame.gameRunning, canMovePiece, placePiece]);

  // Enemy AI game loop
  useEffect(() => {
    if (!enemyGame.gameRunning || !enemyGame.currentPiece) return;

    enemyGameLoopRef.current = setInterval(() => {
      setEnemyGame(prev => {
        if (!prev.currentPiece || !prev.gameRunning) return prev;

        const aiMove = aiRef.current.makeMove();
        let newPiece = { ...prev.currentPiece };

        switch (aiMove) {
          case 'left':
            if (canMovePiece(newPiece, newPiece.x - 1, newPiece.y, prev.grid)) {
              newPiece.x--;
            }
            break;
          case 'right':
            if (canMovePiece(newPiece, newPiece.x + 1, newPiece.y, prev.grid)) {
              newPiece.x++;
            }
            break;
          case 'rotate':
            const rotated = rotatePiece(newPiece.shape);
            if (canMovePiece({ ...newPiece, shape: rotated }, newPiece.x, newPiece.y, prev.grid)) {
              newPiece.shape = rotated;
            }
            break;
        }

        const newPieceDown = { ...newPiece, y: newPiece.y + 1 };

        if (canMovePiece(newPieceDown, newPiece.x, newPiece.y + 1, prev.grid)) {
          return { ...prev, currentPiece: newPieceDown };
        } else {
          placePiece(newPiece, prev.grid, setEnemyGame);
          
          if (newPiece.y <= 1) {
            return { ...prev, gameOver: true, gameRunning: false };
          }

          return { ...prev, currentPiece: null };
        }
      });
    }, 500);

    return () => clearInterval(enemyGameLoopRef.current);
  }, [enemyGame.gameRunning, canMovePiece, placePiece]);

  const renderGrid = useCallback((grid: string[][], currentPiece: Piece | null) => {
    return (
      <>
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

        {currentPiece &&
          currentPiece.shape.map((row, y) => (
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
      </>
    );
  }, []);

  const winner = useMemo(() => {
    if (playerGame.gameOver && enemyGame.gameOver) {
      return playerGame.score > enemyGame.score ? 'player' : enemyGame.score > playerGame.score ? 'enemy' : 'tie';
    }
    return null;
  }, [playerGame.gameOver, playerGame.score, enemyGame.gameOver, enemyGame.score]);

  return (
    <main className={styles.tetrisContainer}>
      <Confetti width={windowSize.width} height={windowSize.height} />
      
      <div className={styles.gameWrapper}>
        {/* Player Side */}
        <div className={styles.playerSide}>
          <div className={styles.playerHeader}>
            <h2>Você</h2>
            <div className={styles.playerStats}>
              <p className={styles.score}>Pontos: <strong>{playerGame.score}</strong></p>
              <p className={styles.lines}>Linhas: <strong>{playerGame.lines}</strong></p>
            </div>
          </div>

          <div
            className={styles.tetrisGame}
            style={{
              width: GRID_WIDTH * CELL_SIZE,
              height: GRID_HEIGHT * CELL_SIZE,
            }}
          >
            {renderGrid(playerGame.grid, playerGame.currentPiece)}
          </div>

          <div className={styles.controls}>
            <p>⬅️➡️ Mover</p>
            <p>⬇️ Desce</p>
            <p>ESPAÇO Girar</p>
            <p>P Pausar</p>
          </div>

          {playerGame.gameOver && (
            <div className={styles.gameOverOverlay}>
              <div className={styles.gameOverContent}>
                <h3>Game Over!</h3>
                <p className={styles.finalScore}>Pontuação: {playerGame.score}</p>
              </div>
            </div>
          )}
        </div>

        {/* VS */}
        <div className={styles.vsSection}>
          <div className={styles.vsBadge}>VS</div>
          {winner && (
            <div className={styles.winnerBadge}>
              {winner === 'tie' ? 'EMPATE' : winner === 'player' ? 'VOCÊ VENCEU!' : 'INIMIGO VENCEU!'}
            </div>
          )}
        </div>

        {/* Enemy Side */}
        <div className={styles.enemySide}>
          <div className={styles.enemyHeader}>
            <h2>IA Inimiga</h2>
            <div className={styles.enemyStats}>
              <p className={styles.score}>Pontos: <strong>{enemyGame.score}</strong></p>
              <p className={styles.lines}>Linhas: <strong>{enemyGame.lines}</strong></p>
            </div>
          </div>

          <div
            className={styles.tetrisGame}
            style={{
              width: GRID_WIDTH * CELL_SIZE,
              height: GRID_HEIGHT * CELL_SIZE,
            }}
          >
            {renderGrid(enemyGame.grid, enemyGame.currentPiece)}
          </div>

          <div className={styles.aiDifficulty}>
            <p>Dificuldade: Médio</p>
          </div>

          {enemyGame.gameOver && (
            <div className={styles.gameOverOverlay}>
              <div className={styles.gameOverContent}>
                <h3>Game Over!</h3>
                <p className={styles.finalScore}>Pontuação: {enemyGame.score}</p>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className={styles.footer}>
        <button
          onClick={() => {
            setPlayerGame({
              grid: Array(GRID_HEIGHT).fill(null).map(() => Array(GRID_WIDTH).fill('')),
              currentPiece: null,
              score: 0,
              gameOver: false,
              gameRunning: true,
              lines: 0,
            });
            setEnemyGame({
              grid: Array(GRID_HEIGHT).fill(null).map(() => Array(GRID_WIDTH).fill('')),
              currentPiece: null,
              score: 0,
              gameOver: false,
              gameRunning: true,
              lines: 0,
            });
          }}
          className={styles.restartButton}
        >
          🔄 Novo Jogo
        </button>
      </div>
    </main>
  );
}
