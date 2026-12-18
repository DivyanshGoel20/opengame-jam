import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Play, RotateCcw, Trophy } from 'lucide-react';
import { sound } from '../../utils/sound';

type FruitType = 'apple' | 'banana' | 'orange' | 'grapes' | 'cherry';

interface Point {
  x: number;
  y: number;
}

interface FruitItem extends Point {
  type: FruitType;
}

const GRID_W = 17;
const GRID_H = 15;
const CELL_SIZE = 30;
const TICK_MS = 175;

const SECRET_SEQUENCE: FruitType[] = [
  'apple',
  'cherry',
  'orange',
  'banana',
  'grapes',
  'apple',
];

const SECRET_PASSWORD = 'KN5DQ';
const ALL_FRUITS: FruitType[] = ['apple', 'banana', 'orange', 'grapes', 'cherry'];

function drawFruitVector(
  ctx: CanvasRenderingContext2D,
  type: FruitType,
  cx: number,
  cy: number
) {
  ctx.save();
  // Ground shadow
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 10, 9, 3.5, 0, 0, Math.PI * 2);
  ctx.fill();

  switch (type) {
    case 'apple': {
      // Red glossy apple
      ctx.fillStyle = '#e11d48';
      ctx.beginPath();
      ctx.arc(cx - 2, cy + 1, 7.5, 0, Math.PI * 2);
      ctx.arc(cx + 2, cy + 1, 7.5, 0, Math.PI * 2);
      ctx.fill();
      // Highlight
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.beginPath();
      ctx.ellipse(cx - 4, cy - 2, 2.2, 3.5, -0.4, 0, Math.PI * 2);
      ctx.fill();
      // Stem & leaf
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy - 6);
      ctx.lineTo(cx + 1, cy - 11);
      ctx.stroke();
      ctx.fillStyle = '#22c55e';
      ctx.beginPath();
      ctx.ellipse(cx + 4, cy - 9, 4, 2, -0.5, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'banana': {
      // Curved yellow banana
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(cx - 2, cy - 2, 9, 0.25 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx - 2, cy - 2, 8, 0.35 * Math.PI, 0.75 * Math.PI);
      ctx.stroke();
      // Tips
      ctx.fillStyle = '#713f12';
      ctx.beginPath();
      ctx.arc(cx + 5, cy + 4, 1.5, 0, Math.PI * 2);
      ctx.arc(cx - 10, cy + 2, 1.5, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'orange': {
      // Bright orange with dimple & leaf
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.arc(cx, cy + 1, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fdba74';
      ctx.beginPath();
      ctx.arc(cx - 3, cy - 2, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#16a34a';
      ctx.beginPath();
      ctx.ellipse(cx + 2, cy - 9, 4, 2, -0.3, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'grapes': {
      // Purple cluster
      const pts = [
        [cx - 4, cy - 3],
        [cx + 4, cy - 3],
        [cx, cy - 4],
        [cx - 3, cy + 2],
        [cx + 3, cy + 2],
        [cx, cy + 6],
      ];
      for (const [gx, gy] of pts) {
        ctx.fillStyle = '#9333ea';
        ctx.beginPath();
        ctx.arc(gx, gy, 3.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.28)';
        ctx.beginPath();
        ctx.arc(gx - 1, gy - 1, 1, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = '#65a30d';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy - 7);
      ctx.lineTo(cx, cy - 11);
      ctx.stroke();
      break;
    }
    case 'cherry': {
      // Twin cherries with stems
      ctx.strokeStyle = '#15803d';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(cx - 4, cy + 2);
      ctx.quadraticCurveTo(cx - 2, cy - 7, cx + 1, cy - 10);
      ctx.moveTo(cx + 5, cy + 3);
      ctx.quadraticCurveTo(cx + 3, cy - 6, cx + 1, cy - 10);
      ctx.stroke();

      ctx.fillStyle = '#be123c';
      ctx.beginPath();
      ctx.arc(cx - 4, cy + 4, 4.5, 0, Math.PI * 2);
      ctx.arc(cx + 5, cy + 5, 4.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(255,255,255,0.4)';
      ctx.beginPath();
      ctx.arc(cx - 5.5, cy + 2.5, 1.3, 0, Math.PI * 2);
      ctx.arc(cx + 3.5, cy + 3.5, 1.3, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
  }
  ctx.restore();
}

function randomFreeCell(occupied: Point[]): Point {
  const free: Point[] = [];
  for (let y = 0; y < GRID_H; y++) {
    for (let x = 0; x < GRID_W; x++) {
      if (!occupied.some((p) => p.x === x && p.y === y)) {
        free.push({ x, y });
      }
    }
  }
  return free[Math.floor(Math.random() * free.length)] || { x: 8, y: 7 };
}

function createInitialFruits(snake: Point[]): FruitItem[] {
  const taken = [...snake];
  return ALL_FRUITS.map((type) => {
    const pos = randomFreeCell(taken);
    taken.push(pos);
    return { ...pos, type };
  });
}

export const SnakeApp: React.FC = () => {
  const [status, setStatus] = useState<'idle' | 'playing' | 'gameover' | 'secret'>('idle');
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(0);
  const [decodedText, setDecodedText] = useState('');

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const snakeRef = useRef<Point[]>([
    { x: 4, y: 7 },
    { x: 3, y: 7 },
    { x: 2, y: 7 },
  ]);
  const dirRef = useRef<Point>({ x: 1, y: 0 });
  const dirQueueRef = useRef<Point[]>([]);
  const fruitsRef = useRef<FruitItem[]>(createInitialFruits(snakeRef.current));
  const eatenHistoryRef = useRef<FruitType[]>([]);

  const drawBoard = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    for (let y = 0; y < GRID_H; y++) {
      for (let x = 0; x < GRID_W; x++) {
        ctx.fillStyle = (x + y) % 2 === 0 ? '#aad751' : '#a2d149';
        ctx.fillRect(x * CELL_SIZE, y * CELL_SIZE, CELL_SIZE, CELL_SIZE);
      }
    }

    for (const f of fruitsRef.current) {
      const cx = f.x * CELL_SIZE + CELL_SIZE / 2;
      const cy = f.y * CELL_SIZE + CELL_SIZE / 2;
      drawFruitVector(ctx, f.type, cx, cy);
    }

    const snake = snakeRef.current;
    for (let i = snake.length - 1; i >= 0; i--) {
      const seg = snake[i];
      const px = seg.x * CELL_SIZE;
      const py = seg.y * CELL_SIZE;
      const isHead = i === 0;

      ctx.fillStyle = isHead ? '#2563eb' : i % 2 === 0 ? '#3b82f6' : '#4f8df7';
      const pad = isHead ? 1.5 : 2.5;
      const size = CELL_SIZE - pad * 2;
      const radius = isHead ? 9 : 7;

      ctx.beginPath();
      ctx.roundRect(px + pad, py + pad, size, size, radius);
      ctx.fill();

      if (isHead) {
        const d = dirRef.current;
        const ex1 = px + CELL_SIZE / 2 + d.x * 5 - d.y * 5.5;
        const ey1 = py + CELL_SIZE / 2 + d.y * 5 + d.x * 5.5;
        const ex2 = px + CELL_SIZE / 2 + d.x * 5 + d.y * 5.5;
        const ey2 = py + CELL_SIZE / 2 + d.y * 5 - d.x * 5.5;

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(ex1, ey1, 3.8, 0, Math.PI * 2);
        ctx.arc(ex2, ey2, 3.8, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(ex1 + d.x * 1.3, ey1 + d.y * 1.3, 1.9, 0, Math.PI * 2);
        ctx.arc(ex2 + d.x * 1.3, ey2 + d.y * 1.3, 1.9, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }, []);

  const resetGame = useCallback(() => {
    const startSnake = [
      { x: 4, y: 7 },
      { x: 3, y: 7 },
      { x: 2, y: 7 },
    ];
    snakeRef.current = startSnake;
    dirRef.current = { x: 1, y: 0 };
    dirQueueRef.current = [];
    fruitsRef.current = createInitialFruits(startSnake);
    eatenHistoryRef.current = [];
    setScore(0);
    setDecodedText('');
    setStatus('playing');
    drawBoard();
  }, [drawBoard]);

  useEffect(() => {
    drawBoard();
  }, [drawBoard]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (status !== 'playing') return;
      const map: Record<string, Point> = {
        ArrowUp: { x: 0, y: -1 },
        w: { x: 0, y: -1 },
        W: { x: 0, y: -1 },
        ArrowDown: { x: 0, y: 1 },
        s: { x: 0, y: 1 },
        S: { x: 0, y: 1 },
        ArrowLeft: { x: -1, y: 0 },
        a: { x: -1, y: 0 },
        A: { x: -1, y: 0 },
        ArrowRight: { x: 1, y: 0 },
        d: { x: 1, y: 0 },
        D: { x: 1, y: 0 },
      };
      const next = map[e.key];
      if (!next) return;
      e.preventDefault();

      const last =
        dirQueueRef.current.length > 0
          ? dirQueueRef.current[dirQueueRef.current.length - 1]
          : dirRef.current;

      if (next.x + last.x === 0 && next.y + last.y === 0) return;
      if (next.x === last.x && next.y === last.y) return;
      if (dirQueueRef.current.length < 3) {
        dirQueueRef.current.push(next);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [status]);

  useEffect(() => {
    if (status !== 'playing') return;

    const timer = window.setInterval(() => {
      if (dirQueueRef.current.length > 0) {
        dirRef.current = dirQueueRef.current.shift()!;
      }

      const snake = snakeRef.current;
      const head = snake[0];
      const nextHead = {
        x: head.x + dirRef.current.x,
        y: head.y + dirRef.current.y,
      };

      if (
        nextHead.x < 0 ||
        nextHead.x >= GRID_W ||
        nextHead.y < 0 ||
        nextHead.y >= GRID_H
      ) {
        sound.playError();
        setStatus('gameover');
        return;
      }

      const eatenIndex = fruitsRef.current.findIndex(
        (f) => f.x === nextHead.x && f.y === nextHead.y
      );
      const bodyToCheck = eatenIndex >= 0 ? snake : snake.slice(0, -1);

      if (bodyToCheck.some((s) => s.x === nextHead.x && s.y === nextHead.y)) {
        sound.playError();
        setStatus('gameover');
        return;
      }

      const nextSnake = [nextHead, ...snake];
      if (eatenIndex >= 0) {
        const eatenFruit = fruitsRef.current[eatenIndex];
        sound.playClick();

        setScore((s) => {
          const next = s + 1;
          setBestScore((b) => Math.max(b, next));
          return next;
        });

        const occupied = [...nextSnake, ...fruitsRef.current.filter((_, i) => i !== eatenIndex)];
        const newPos = randomFreeCell(occupied);
        fruitsRef.current = fruitsRef.current.map((f, i) =>
          i === eatenIndex ? { ...newPos, type: eatenFruit.type } : f
        );

        const hist = [...eatenHistoryRef.current, eatenFruit.type].slice(-SECRET_SEQUENCE.length);
        eatenHistoryRef.current = hist;

        if (
          hist.length === SECRET_SEQUENCE.length &&
          hist.every((t, i) => t === SECRET_SEQUENCE[i])
        ) {
          snakeRef.current = nextSnake;
          drawBoard();
          sound.playUnlock();
          setStatus('secret');
          return;
        }
      } else {
        nextSnake.pop();
      }

      snakeRef.current = nextSnake;
      drawBoard();
    }, TICK_MS);

    return () => window.clearInterval(timer);
  }, [status, drawBoard]);

  useEffect(() => {
    if (status !== 'secret') return;
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-#';
    let frame = 0;
    const totalFrames = 26;

    const id = window.setInterval(() => {
      frame++;
      const lockedCount = Math.floor((frame / totalFrames) * SECRET_PASSWORD.length);
      const next = SECRET_PASSWORD.split('')
        .map((ch, idx) =>
          idx < lockedCount
            ? ch
            : chars[Math.floor(Math.random() * chars.length)]
        )
        .join('');
      setDecodedText(next);
      if (frame >= totalFrames) {
        setDecodedText(SECRET_PASSWORD);
        window.clearInterval(id);
      }
    }, 55);

    return () => window.clearInterval(id);
  }, [status]);

  return (
    <div className="flex flex-col items-center justify-center h-full bg-[#4a752c] select-none overflow-hidden p-4">
      <div className="flex flex-col rounded-lg overflow-hidden shadow-2xl border-4 border-[#578a34]">
        <div className="h-12 px-4 bg-[#4a752c] flex items-center justify-between text-white">
          <div className="flex items-center gap-5">
            <div className="flex items-center gap-2 font-semibold text-base">
              <span className="inline-block w-3.5 h-3.5 rounded-full bg-rose-500 border border-rose-300" />
              <span>{score}</span>
            </div>
            <div className="flex items-center gap-1.5 text-sm text-white/85">
              <Trophy className="w-4 h-4 text-amber-300" />
              <span>{bestScore}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              sound.playClick();
              resetGame();
            }}
            className="p-1.5 rounded-md hover:bg-white/15 transition-colors cursor-pointer"
            title="Restart"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>

        <div className="relative">
          <canvas
            ref={canvasRef}
            width={GRID_W * CELL_SIZE}
            height={GRID_H * CELL_SIZE}
            className="block"
          />

          {(status === 'idle' || status === 'gameover') && (
            <div className="absolute inset-0 bg-black/55 backdrop-blur-[2px] flex flex-col items-center justify-center gap-4 text-white">
              <div className="text-center">
                <div className="text-2xl font-bold tracking-tight">
                  {status === 'gameover' ? 'Game Over' : 'Snake'}
                </div>
                <div className="text-xs text-slate-200 mt-1">
                  Use Arrow Keys or WASD to move
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  resetGame();
                }}
                className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#1a73e8] hover:bg-[#1b66c9] text-sm font-semibold shadow-lg transition-colors cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                {status === 'gameover' ? 'Play Again' : 'Play'}
              </button>
            </div>
          )}

          {status === 'secret' && (
            <div className="absolute inset-0 bg-slate-950/85 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center animate-window-open">
              <div className="w-full max-w-xs rounded-xl bg-slate-900/95 border border-emerald-400/50 p-6 shadow-[0_0_40px_rgba(16,185,129,0.28)] space-y-4">
                <div className="text-[11px] font-mono uppercase tracking-[0.22em] text-emerald-400 animate-pulse">
                  Sequence Matched • Paused
                </div>

                <div className="text-xs font-semibold tracking-wide text-slate-200">
                  PorchView Access Code
                </div>

                <div className="py-3 px-4 rounded-lg bg-black/70 border border-emerald-500/30 font-mono text-2xl font-bold tracking-[0.18em] text-emerald-300">
                  {decodedText}
                </div>

                <div className="flex items-center justify-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      eatenHistoryRef.current = [];
                      setStatus('playing');
                    }}
                    className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white cursor-pointer"
                  >
                    Resume Game
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      resetGame();
                    }}
                    className="px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-xs text-slate-200 cursor-pointer"
                  >
                    Restart
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
