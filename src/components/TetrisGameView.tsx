import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  Play, Pause, RotateCcw, Volume2, VolumeX, Shield,
  ArrowDown, ArrowLeft, ArrowRight, RefreshCw, Zap, Trophy, Flame
} from 'lucide-react';
import { synth } from '../utils/audioSynth';
import {
  BOARD_COLS, BOARD_ROWS, BagRandomizer, Piece, PieceType, TETROMINOES,
  createPiece, getGhostY, getSpeedByLevel, isValidPosition, tryRotatePiece, Particle
} from '../utils/tetrisCore';

export const TetrisGameView: React.FC = () => {
  // Game state
  const [board, setBoard] = useState<(string | null)[][]>(() =>
    Array.from({ length: BOARD_ROWS }, () => Array(BOARD_COLS).fill(null))
  );
  const [currentPiece, setCurrentPiece] = useState<Piece | null>(null);
  const [holdPiece, setHoldPiece] = useState<PieceType | null>(null);
  const [canHold, setCanHold] = useState<boolean>(true);
  const [nextPieces, setNextPieces] = useState<PieceType[]>([]);
  const [score, setScore] = useState<number>(0);
  const [lines, setLines] = useState<number>(0);
  const [level, setLevel] = useState<number>(1);
  const [combo, setCombo] = useState<number>(-1);
  const [highScore, setHighScore] = useState<number>(() => {
    return parseInt(localStorage.getItem('tetris_esports_high_score') || '0', 10);
  });
  const [status, setStatus] = useState<'idle' | 'playing' | 'paused' | 'gameover'>('idle');
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [screenShake, setScreenShake] = useState<boolean>(false);
  const [comboText, setComboText] = useState<{ text: string; id: number } | null>(null);

  // Canvas & Animation refs
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const bagRef = useRef<BagRandomizer>(new BagRandomizer());
  const particlesRef = useRef<Particle[]>([]);
  const requestRef = useRef<number | null>(null);
  const lastDropTimeRef = useRef<number>(0);

  // DAS (Delayed Auto Shift) & ARR (Auto Repeat Rate) state management
  const keysDownRef = useRef<{ [key: string]: boolean }>({});
  const dasTimerRef = useRef<{ [key: string]: number }>({});
  const arrTimerRef = useRef<{ [key: string]: number }>({});

  const DAS_DELAY = 150; // ms before auto-repeat kicks in
  const ARR_RATE = 30;   // ms per repeated shift

  // Initialize bag & pieces
  const spawnNewPiece = useCallback((currentHoldType?: PieceType) => {
    let typeToSpawn: PieceType;

    if (currentHoldType) {
      typeToSpawn = currentHoldType;
    } else {
      typeToSpawn = nextPieces[0] || bagRef.current.next();
      setNextPieces((prev) => {
        const updated = prev.slice(1);
        while (updated.length < 3) {
          updated.push(bagRef.current.next());
        }
        return updated;
      });
    }

    const newP = createPiece(typeToSpawn);

    setBoard((currentBoard) => {
      if (!isValidPosition(currentBoard, newP)) {
        setStatus('gameover');
        synth.gameOver();
        return currentBoard;
      }
      return currentBoard;
    });

    setCurrentPiece(newP);
    setCanHold(true);
  }, [nextPieces]);

  // Start new game
  const startGame = useCallback(() => {
    bagRef.current = new BagRandomizer();
    const initialNext: PieceType[] = [
      bagRef.current.next(),
      bagRef.current.next(),
      bagRef.current.next(),
    ];
    setNextPieces(initialNext);

    const firstPieceType = bagRef.current.next();
    const firstPiece = createPiece(firstPieceType);

    setBoard(Array.from({ length: BOARD_ROWS }, () => Array(BOARD_COLS).fill(null)));
    setCurrentPiece(firstPiece);
    setHoldPiece(null);
    setCanHold(true);
    setScore(0);
    setLines(0);
    setLevel(1);
    setCombo(-1);
    setStatus('playing');
    lastDropTimeRef.current = performance.now();
  }, []);

  // Spawn explosion particles
  const addParticlesForLines = useCallback((rowsCleared: number[]) => {
    const newParticles: Particle[] = [];
    rowsCleared.forEach((r) => {
      for (let c = 0; c < BOARD_COLS; c++) {
        for (let i = 0; i < 4; i++) {
          newParticles.push({
            id: Math.random(),
            x: c * 28 + 14,
            y: r * 28 + 14,
            vx: (Math.random() - 0.5) * 8,
            vy: (Math.random() - 0.5) * 8 - 2,
            color: ['#00f0f0', '#00ff66', '#ff0055', '#a000ff', '#ffea00'][Math.floor(Math.random() * 5)],
            size: Math.random() * 4 + 2,
            life: 1.0,
            maxLife: 0.6 + Math.random() * 0.4,
          });
        }
      }
    });
    particlesRef.current = [...particlesRef.current, ...newParticles];
  }, []);

  // Lock piece into board and handle line clears
  const lockPiece = useCallback((pieceToLock: Piece) => {
    setBoard((prevBoard) => {
      const newBoard = prevBoard.map((row) => [...row]);
      for (let r = 0; r < pieceToLock.shape.length; r++) {
        for (let c = 0; c < pieceToLock.shape[r].length; c++) {
          if (pieceToLock.shape[r][c] !== 0) {
            const boardX = pieceToLock.x + c;
            const boardY = pieceToLock.y + r;
            if (boardY >= 0 && boardY < BOARD_ROWS && boardX >= 0 && boardX < BOARD_COLS) {
              newBoard[boardY][boardX] = pieceToLock.color;
            }
          }
        }
      }

      // Check full rows
      const fullRowIndices: number[] = [];
      for (let r = 0; r < BOARD_ROWS; r++) {
        if (newBoard[r].every((cell) => cell !== null)) {
          fullRowIndices.push(r);
        }
      }

      if (fullRowIndices.length > 0) {
        addParticlesForLines(fullRowIndices);

        // Remove cleared rows and push empty rows to top
        const filteredBoard = newBoard.filter((_, idx) => !fullRowIndices.includes(idx));
        while (filteredBoard.length < BOARD_ROWS) {
          filteredBoard.unshift(Array(BOARD_COLS).fill(null));
        }

        const cleared = fullRowIndices.length;
        synth.lineClear(cleared);

        // Calculate score & level
        setCombo((prevCombo) => {
          const newCombo = prevCombo + 1;
          if (newCombo > 0) {
            setComboText({ text: `${newCombo}x COMBO!`, id: Date.now() });
          }
          return newCombo;
        });

        setLines((prevLines) => {
          const newLines = prevLines + cleared;
          const newLevel = Math.floor(newLines / 10) + 1;
          setLevel((currentLvl) => {
            if (newLevel > currentLvl) {
              synth.levelUp();
            }
            return newLevel;
          });
          return newLines;
        });

        const scoreMultiplier = [0, 100, 300, 500, 800][cleared] || 1000;
        setScore((prevScore) => {
          const added = scoreMultiplier * level;
          const updated = prevScore + added;
          setHighScore((prevHigh) => {
            if (updated > prevHigh) {
              localStorage.setItem('tetris_esports_high_score', updated.toString());
              return updated;
            }
            return prevHigh;
          });
          return updated;
        });

        if (cleared === 4) {
          setScreenShake(true);
          setTimeout(() => setScreenShake(false), 300);
          setComboText({ text: 'TETRIS! 4-LINE CLEAR', id: Date.now() });
        }

        return filteredBoard;
      } else {
        setCombo(-1);
      }

      return newBoard;
    });

    spawnNewPiece();
  }, [addParticlesForLines, level, spawnNewPiece]);

  // Movement & Rotation Actions
  const moveHorizontal = useCallback((dir: -1 | 1) => {
    if (status !== 'playing' || !currentPiece) return;
    setBoard((currBoard) => {
      if (isValidPosition(currBoard, currentPiece, dir, 0)) {
        setCurrentPiece((p) => p ? { ...p, x: p.x + dir } : null);
        synth.move();
      }
      return currBoard;
    });
  }, [currentPiece, status]);

  const rotate = useCallback((dir: 1 | -1 = 1) => {
    if (status !== 'playing' || !currentPiece) return;
    setBoard((currBoard) => {
      const rotated = tryRotatePiece(currBoard, currentPiece, dir);
      if (rotated) {
        setCurrentPiece(rotated);
        synth.rotate();
      }
      return currBoard;
    });
  }, [currentPiece, status]);

  const softDrop = useCallback(() => {
    if (status !== 'playing' || !currentPiece) return;
    setBoard((currBoard) => {
      if (isValidPosition(currBoard, currentPiece, 0, 1)) {
        setCurrentPiece((p) => p ? { ...p, y: p.y + 1 } : null);
        setScore((s) => s + 1);
        synth.softDrop();
      } else {
        lockPiece(currentPiece);
      }
      return currBoard;
    });
  }, [currentPiece, lockPiece, status]);

  const hardDrop = useCallback(() => {
    if (status !== 'playing' || !currentPiece) return;
    setBoard((currBoard) => {
      const ghostY = getGhostY(currBoard, currentPiece);
      const droppedDistance = ghostY - currentPiece.y;
      const finalPiece = { ...currentPiece, y: ghostY };

      setScore((s) => s + droppedDistance * 2);
      synth.hardDrop();
      lockPiece(finalPiece);

      setScreenShake(true);
      setTimeout(() => setScreenShake(false), 150);

      return currBoard;
    });
  }, [currentPiece, lockPiece, status]);

  const handleHold = useCallback(() => {
    if (status !== 'playing' || !currentPiece || !canHold) return;

    synth.hold();
    setCanHold(false);
    const currentType = currentPiece.type;

    if (holdPiece === null) {
      setHoldPiece(currentType);
      spawnNewPiece();
    } else {
      setHoldPiece(currentType);
      spawnNewPiece(holdPiece);
    }
  }, [canHold, currentPiece, holdPiece, spawnNewPiece, status]);

  // Keyboard Event Handlers
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
      }

      if (status === 'playing') {
        if (e.key === 'p' || e.key === 'P' || e.key === 'Escape') {
          setStatus('paused');
          return;
        }

        if (keysDownRef.current[e.key]) return; // Avoid duplicate down trigger
        keysDownRef.current[e.key] = true;

        if (e.key === 'ArrowLeft') {
          moveHorizontal(-1);
          dasTimerRef.current['ArrowLeft'] = performance.now();
        } else if (e.key === 'ArrowRight') {
          moveHorizontal(1);
          dasTimerRef.current['ArrowRight'] = performance.now();
        } else if (e.key === 'ArrowUp') {
          rotate(1);
        } else if (e.key === 'ArrowDown') {
          softDrop();
        } else if (e.key === ' ') {
          hardDrop();
        } else if (e.key === 'c' || e.key === 'C' || e.key === 'Shift') {
          handleHold();
        }
      } else if (status === 'paused') {
        if (e.key === 'p' || e.key === 'P' || e.key === 'Escape') {
          setStatus('playing');
        }
      } else if (status === 'idle' || status === 'gameover') {
        if (e.key === 'Enter' || e.key === ' ') {
          startGame();
        }
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      keysDownRef.current[e.key] = false;
      delete dasTimerRef.current[e.key];
      delete arrTimerRef.current[e.key];
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [handleHold, hardDrop, moveHorizontal, rotate, softDrop, startGame, status]);

  // DAS & ARR Continuous Input Processing Loop
  useEffect(() => {
    let animId: number;
    const processInput = (now: number) => {
      if (status === 'playing') {
        ['ArrowLeft', 'ArrowRight'].forEach((key) => {
          if (keysDownRef.current[key]) {
            const pressTime = dasTimerRef.current[key];
            if (pressTime && now - pressTime >= DAS_DELAY) {
              const lastArr = arrTimerRef.current[key] || 0;
              if (now - lastArr >= ARR_RATE) {
                moveHorizontal(key === 'ArrowLeft' ? -1 : 1);
                arrTimerRef.current[key] = now;
              }
            }
          }
        });
      }
      animId = requestAnimationFrame(processInput);
    };
    animId = requestAnimationFrame(processInput);
    return () => cancelAnimationFrame(animId);
  }, [moveHorizontal, status]);

  // Main Game Loop (Gravity & Render)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const render = (time: number) => {
      // 1. Gravity check
      if (status === 'playing' && currentPiece) {
        const dropSpeed = getSpeedByLevel(level);
        if (time - lastDropTimeRef.current >= dropSpeed) {
          lastDropTimeRef.current = time;
          if (isValidPosition(board, currentPiece, 0, 1)) {
            setCurrentPiece((p) => p ? { ...p, y: p.y + 1 } : null);
          } else {
            lockPiece(currentPiece);
          }
        }
      }

      // 2. Clear canvas
      const width = canvas.width;
      const height = canvas.height;
      ctx.fillStyle = '#0a0d18';
      ctx.fillRect(0, 0, width, height);

      const cellWidth = width / BOARD_COLS;
      const cellHeight = height / BOARD_ROWS;

      // 3. Draw grid lines
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
      ctx.lineWidth = 1;
      for (let r = 0; r <= BOARD_ROWS; r++) {
        ctx.beginPath();
        ctx.moveTo(0, r * cellHeight);
        ctx.lineTo(width, r * cellHeight);
        ctx.stroke();
      }
      for (let c = 0; c <= BOARD_COLS; c++) {
        ctx.beginPath();
        ctx.moveTo(c * cellWidth, 0);
        ctx.lineTo(c * cellWidth, height);
        ctx.stroke();
      }

      // 4. Draw landed blocks on board
      for (let r = 0; r < BOARD_ROWS; r++) {
        for (let c = 0; c < BOARD_COLS; c++) {
          const color = board[r][c];
          if (color) {
            ctx.fillStyle = color;
            ctx.shadowColor = color;
            ctx.shadowBlur = 8;
            ctx.fillRect(c * cellWidth + 1, r * cellHeight + 1, cellWidth - 2, cellHeight - 2);
            ctx.shadowBlur = 0;
          }
        }
      }

      // 5. Draw active piece & ghost piece
      if (status === 'playing' && currentPiece) {
        // Ghost Piece
        const ghostY = getGhostY(board, currentPiece);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
        ctx.strokeStyle = currentPiece.color;
        ctx.lineWidth = 1.5;

        for (let r = 0; r < currentPiece.shape.length; r++) {
          for (let c = 0; c < currentPiece.shape[r].length; c++) {
            if (currentPiece.shape[r][c] !== 0) {
              const gx = (currentPiece.x + c) * cellWidth;
              const gy = (ghostY + r) * cellHeight;
              if (gy >= 0) {
                ctx.strokeRect(gx + 2, gy + 2, cellWidth - 4, cellHeight - 4);
              }
            }
          }
        }

        // Active Piece
        ctx.fillStyle = currentPiece.color;
        ctx.shadowColor = currentPiece.glowColor;
        ctx.shadowBlur = 12;

        for (let r = 0; r < currentPiece.shape.length; r++) {
          for (let c = 0; c < currentPiece.shape[r].length; c++) {
            if (currentPiece.shape[r][c] !== 0) {
              const px = (currentPiece.x + c) * cellWidth;
              const py = (currentPiece.y + r) * cellHeight;
              if (py >= 0) {
                ctx.fillRect(px + 1, py + 1, cellWidth - 2, cellHeight - 2);
              }
            }
          }
        }
        ctx.shadowBlur = 0;
      }

      // 6. Draw particles
      particlesRef.current.forEach((p, idx) => {
        p.x += p.vx;
        p.y += p.vy;
        p.life -= 0.02;

        if (p.life > 0) {
          ctx.fillStyle = p.color;
          ctx.globalAlpha = p.life / p.maxLife;
          ctx.fillRect(p.x, p.y, p.size, p.size);
          ctx.globalAlpha = 1.0;
        } else {
          particlesRef.current.splice(idx, 1);
        }
      });

      requestRef.current = requestAnimationFrame(render);
    };

    requestRef.current = requestAnimationFrame(render);
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [board, currentPiece, level, lockPiece, status]);

  // Toggle Mute
  const toggleMute = () => {
    const nextState = !isMuted;
    setIsMuted(nextState);
    synth.setMuted(nextState);
  };

  // Helper to render mini piece preview (Hold & Next)
  const renderMiniPreview = (type: PieceType | null) => {
    if (!type) return <div className="w-16 h-16" />;
    const info = TETROMINOES[type];
    const shape = info.shape[0];

    return (
      <div className="grid gap-1 justify-center items-center" style={{ gridTemplateColumns: `repeat(${shape[0].length}, 1fr)` }}>
        {shape.map((row, r) =>
          row.map((cell, c) => (
            <div
              key={`${r}-${c}`}
              className="w-4 h-4 rounded-sm transition-all duration-200"
              style={{
                backgroundColor: cell ? info.color : 'transparent',
                boxShadow: cell ? `0 0 6px ${info.glowColor}` : 'none',
              }}
            />
          ))
        )}
      </div>
    );
  };

  return (
    <div className="flex flex-col items-center justify-center p-2 sm:p-4 min-h-[calc(100vh-80px)] bg-[#070913] text-gray-100 font-sans select-none">
      {/* Title & HUD Bar */}
      <div className="w-full max-w-4xl flex items-center justify-between bg-[#11162a] border border-cyan-500/30 rounded-xl px-4 py-3 mb-4 shadow-lg shadow-cyan-950/20">
        <div className="flex items-center space-x-3">
          <div className="w-3 h-8 bg-cyan-400 rounded-full animate-pulse shadow-[0_0_12px_#00f0f0]" />
          <div>
            <h1 className="text-xl sm:text-2xl font-black tracking-wider bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-500 bg-clip-text text-transparent">
              TETRIS ESPORTS CYBERPUNK
            </h1>
            <p className="text-xs text-gray-400 font-medium hidden sm:block">
              HTML5 Standard SRS Edition • Web Audio Synthesizer
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={toggleMute}
            className="p-2 rounded-lg bg-gray-800/80 hover:bg-gray-700 text-gray-300 border border-gray-700 transition"
            title={isMuted ? 'Bật âm thanh' : 'Tắt âm thanh'}
          >
            {isMuted ? <VolumeX className="w-5 h-5 text-red-400" /> : <Volume2 className="w-5 h-5 text-cyan-400" />}
          </button>

          {status === 'playing' ? (
            <button
              onClick={() => setStatus('paused')}
              className="flex items-center space-x-1 px-3 py-2 rounded-lg bg-amber-500/20 text-amber-300 border border-amber-500/40 hover:bg-amber-500/30 font-semibold text-sm transition"
            >
              <Pause className="w-4 h-4" />
              <span className="hidden sm:inline">Tạm dừng</span>
            </button>
          ) : (
            <button
              onClick={startGame}
              className="flex items-center space-x-1 px-4 py-2 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-sm shadow-md shadow-cyan-500/30 transition"
            >
              <Play className="w-4 h-4" />
              <span>{status === 'idle' ? 'Chơi ngay' : 'Chơi lại'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Game Container */}
      <div className="flex flex-col lg:flex-row items-center lg:items-start justify-center gap-4 w-full max-w-4xl">
        
        {/* Left Sidebar: Hold & High Score */}
        <div className="flex lg:flex-col justify-between w-full lg:w-44 gap-3">
          {/* Hold Box */}
          <div className="flex-1 bg-[#11162a] border border-gray-800 rounded-xl p-3 flex flex-col items-center justify-center min-h-[120px]">
            <span className="text-xs font-bold text-gray-400 tracking-wider uppercase mb-2 flex items-center gap-1">
              <Shield className="w-3.5 h-3.5 text-cyan-400" /> Hold (Phím C/Shift)
            </span>
            <div className="p-2 bg-gray-900/60 rounded-lg w-full flex items-center justify-center min-h-[64px]">
              {renderMiniPreview(holdPiece)}
            </div>
          </div>

          {/* High Score Panel */}
          <div className="flex-1 bg-[#11162a] border border-amber-500/20 rounded-xl p-3 flex flex-col items-center justify-center">
            <span className="text-xs font-bold text-amber-400 tracking-wider uppercase mb-1 flex items-center gap-1">
              <Trophy className="w-3.5 h-3.5 text-amber-400" /> Điểm Cao Nhất
            </span>
            <span className="text-lg sm:text-2xl font-black text-amber-300">
              {highScore.toLocaleString()}
            </span>
          </div>
        </div>

        {/* Center: Main Game Board Canvas */}
        <div className="relative">
          <div
            className={`relative p-1 bg-gradient-to-b from-cyan-500/30 via-purple-500/20 to-pink-500/30 rounded-2xl shadow-2xl border border-cyan-500/30 transition-transform ${
              screenShake ? 'translate-y-1 scale-[0.99]' : ''
            }`}
          >
            <canvas
              ref={canvasRef}
              width={280}
              height={560}
              className="rounded-xl bg-[#0a0d18] block"
            />

            {/* Floating Combo / Event Notification */}
            {comboText && (
              <div
                key={comboText.id}
                className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 px-4 py-2 bg-gradient-to-r from-pink-600 to-purple-600 text-white font-black text-lg sm:text-xl rounded-full shadow-lg shadow-pink-500/50 animate-bounce pointer-events-none z-10 text-center whitespace-nowrap"
              >
                {comboText.text}
              </div>
            )}

            {/* Overlay: Start Screen */}
            {status === 'idle' && (
              <div className="absolute inset-0 bg-[#070913]/90 backdrop-blur-sm rounded-xl flex flex-col items-center justify-center p-6 text-center z-20">
                <div className="w-16 h-16 rounded-full bg-cyan-500/20 border border-cyan-400 flex items-center justify-center mb-4 text-cyan-300 animate-pulse">
                  <Play className="w-8 h-8 translate-x-0.5" />
                </div>
                <h2 className="text-2xl font-black text-white mb-2">SẴN SÀNG QUYẾT CHIẾN?</h2>
                <p className="text-xs text-gray-300 mb-6 max-w-xs leading-relaxed">
                  Trải nghiệm game xếp hình Tetris chuẩn eSports với hệ thống xoay SRS, Ghost Piece, Hold Box & Âm thanh Web Audio Synth.
                </p>
                <button
                  onClick={startGame}
                  className="w-full max-w-xs py-3 rounded-xl bg-gradient-to-r from-cyan-500 via-blue-600 to-purple-600 text-white font-bold text-base shadow-lg shadow-cyan-500/30 hover:scale-105 transition"
                >
                  BẮT ĐẦU CHƠI (ENTER)
                </button>
              </div>
            )}

            {/* Overlay: Pause Modal */}
            {status === 'paused' && (
              <div className="absolute inset-0 bg-[#070913]/85 backdrop-blur-sm rounded-xl flex flex-col items-center justify-center p-6 text-center z-20">
                <div className="w-14 h-14 rounded-full bg-amber-500/20 border border-amber-400 flex items-center justify-center mb-3 text-amber-300">
                  <Pause className="w-7 h-7" />
                </div>
                <h2 className="text-xl font-bold text-white mb-1">ĐANG TẠM DỪNG</h2>
                <p className="text-xs text-gray-400 mb-4">Bấm 'P' hoặc phím Esc để tiếp tục</p>
                <button
                  onClick={() => setStatus('playing')}
                  className="px-6 py-2.5 rounded-lg bg-amber-500 text-slate-950 font-bold text-sm hover:bg-amber-400 transition"
                >
                  Tiếp Tục Chơi
                </button>
              </div>
            )}

            {/* Overlay: Game Over */}
            {status === 'gameover' && (
              <div className="absolute inset-0 bg-red-950/90 backdrop-blur-sm rounded-xl flex flex-col items-center justify-center p-6 text-center z-20">
                <div className="w-14 h-14 rounded-full bg-red-500/20 border border-red-400 flex items-center justify-center mb-3 text-red-400 animate-bounce">
                  <Flame className="w-7 h-7" />
                </div>
                <h2 className="text-2xl font-black text-red-400 mb-1">GAME OVER</h2>
                <p className="text-xs text-gray-300 mb-4">Khối gạch đã vọt quá giới hạn bàn chơi!</p>

                <div className="bg-slate-900/80 border border-gray-800 rounded-lg p-3 w-full max-w-xs mb-5 text-left space-y-1 text-xs">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Điểm trận này:</span>
                    <span className="font-bold text-cyan-300">{score.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Số hàng ăn được:</span>
                    <span className="font-bold text-emerald-400">{lines}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Cấp độ đạt tới:</span>
                    <span className="font-bold text-amber-400">Level {level}</span>
                  </div>
                </div>

                <button
                  onClick={startGame}
                  className="w-full max-w-xs py-3 rounded-xl bg-gradient-to-r from-red-500 to-pink-600 text-white font-bold text-sm shadow-lg shadow-red-500/40 hover:scale-105 transition"
                >
                  CHƠI LẠI NGAY (ENTER)
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right Sidebar: Next Pieces & Stats */}
        <div className="flex lg:flex-col justify-between w-full lg:w-48 gap-3">
          {/* Next 3 Pieces Preview */}
          <div className="flex-1 bg-[#11162a] border border-gray-800 rounded-xl p-3 flex flex-col items-center">
            <span className="text-xs font-bold text-gray-400 tracking-wider uppercase mb-2">
              Khối Tiếp Theo (Next 3)
            </span>
            <div className="flex flex-row lg:flex-col items-center justify-center gap-3 w-full">
              {nextPieces.slice(0, 3).map((type, idx) => (
                <div
                  key={idx}
                  className="p-2 bg-gray-900/60 rounded-lg w-full flex items-center justify-center min-h-[50px]"
                >
                  {renderMiniPreview(type)}
                </div>
              ))}
            </div>
          </div>

          {/* Stats Box */}
          <div className="flex-1 bg-[#11162a] border border-gray-800 rounded-xl p-3 space-y-3">
            <div>
              <span className="text-xs text-gray-400 block font-semibold uppercase">Điểm Số (Score)</span>
              <span className="text-2xl font-black text-cyan-400">{score.toLocaleString()}</span>
            </div>
            <div className="flex justify-between border-t border-gray-800 pt-2">
              <div>
                <span className="text-[10px] text-gray-400 block font-semibold uppercase">Số Hàng</span>
                <span className="text-base font-bold text-emerald-400">{lines}</span>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-gray-400 block font-semibold uppercase">Cấp Độ</span>
                <span className="text-base font-bold text-amber-400">Level {level}</span>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* Touch Controls for Mobile Devices */}
      <div className="w-full max-w-4xl mt-4 bg-[#11162a] border border-gray-800 rounded-xl p-3 grid grid-cols-5 gap-2 sm:hidden">
        <button
          onClick={() => moveHorizontal(-1)}
          className="p-3 bg-gray-800 active:bg-cyan-600 rounded-lg flex items-center justify-center text-white"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>
        <button
          onClick={() => rotate(1)}
          className="p-3 bg-purple-900/80 active:bg-purple-600 rounded-lg flex items-center justify-center text-purple-200"
        >
          <RefreshCw className="w-6 h-6" />
        </button>
        <button
          onClick={() => moveHorizontal(1)}
          className="p-3 bg-gray-800 active:bg-cyan-600 rounded-lg flex items-center justify-center text-white"
        >
          <ArrowRight className="w-6 h-6" />
        </button>
        <button
          onClick={softDrop}
          className="p-3 bg-blue-900/80 active:bg-blue-600 rounded-lg flex items-center justify-center text-blue-200"
        >
          <ArrowDown className="w-6 h-6" />
        </button>
        <button
          onClick={hardDrop}
          className="p-3 bg-pink-900/80 active:bg-pink-600 rounded-lg flex items-center justify-center text-pink-200"
        >
          <Zap className="w-6 h-6" />
        </button>
      </div>

      {/* Desktop Keyboard Shortcuts Reference */}
      <div className="w-full max-w-4xl mt-3 hidden sm:flex items-center justify-around text-xs text-gray-400 bg-[#0b0e1b] py-2 px-4 rounded-lg border border-gray-800">
        <span><b>⬅️ ➡️</b> Di chuyển</span>
        <span><b>⬆️</b> Xoay SRS</span>
        <span><b>⬇️</b> Soft Drop</span>
        <span><b>Space</b> Hard Drop</span>
        <span><b>Shift / C</b> Hold Piece</span>
        <span><b>P / Esc</b> Tạm dừng</span>
      </div>
    </div>
  );
};
