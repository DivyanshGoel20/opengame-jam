import React, { useEffect, useState } from 'react';
import { Bomb, Flag, RotateCcw } from 'lucide-react';
import { sound } from '../../utils/sound';

interface Cell {
  isMine: boolean;
  revealed: boolean;
  flagged: boolean;
  adj: number;
}

const ROWS = 9;
const COLS = 9;
const MINES = 10;

function createBoard(): Cell[][] {
  const grid: Cell[][] = Array.from({ length: ROWS }, () =>
    Array.from({ length: COLS }, () => ({
      isMine: false,
      revealed: false,
      flagged: false,
      adj: 0,
    }))
  );

  let placed = 0;
  while (placed < MINES) {
    const r = Math.floor(Math.random() * ROWS);
    const c = Math.floor(Math.random() * COLS);
    if (!grid[r][c].isMine) {
      grid[r][c].isMine = true;
      placed++;
    }
  }

  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (grid[r][c].isMine) continue;
      let count = 0;
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          const nr = r + dr;
          const nc = c + dc;
          if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS && grid[nr][nc].isMine) {
            count++;
          }
        }
      }
      grid[r][c].adj = count;
    }
  }

  return grid;
}

const NUM_COLORS: Record<number, string> = {
  1: 'text-sky-400',
  2: 'text-emerald-400',
  3: 'text-rose-400',
  4: 'text-indigo-400',
  5: 'text-amber-400',
  6: 'text-cyan-400',
  7: 'text-purple-400',
  8: 'text-slate-300',
};

export const MinesweeperApp: React.FC = () => {
  const [board, setBoard] = useState<Cell[][]>(() => createBoard());
  const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing');
  const [seconds, setSeconds] = useState(0);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    if (!started || status !== 'playing') return;
    const id = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [started, status]);

  const reset = () => {
    sound.playClick();
    setBoard(createBoard());
    setStatus('playing');
    setSeconds(0);
    setStarted(false);
  };

  const reveal = (r: number, c: number) => {
    if (status !== 'playing') return;
    const cell = board[r][c];
    if (cell.revealed || cell.flagged) return;

    if (!started) setStarted(true);
    const next = board.map((row) => row.map((item) => ({ ...item })));

    if (next[r][c].isMine) {
      sound.playError();
      for (let rr = 0; rr < ROWS; rr++) {
        for (let cc = 0; cc < COLS; cc++) {
          if (next[rr][cc].isMine) next[rr][cc].revealed = true;
        }
      }
      setBoard(next);
      setStatus('lost');
      return;
    }

    sound.playClick();
    const stack: [number, number][] = [[r, c]];
    while (stack.length > 0) {
      const [cr, cc] = stack.pop()!;
      const cur = next[cr][cc];
      if (cur.revealed || cur.flagged) continue;
      cur.revealed = true;
      if (cur.adj === 0) {
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            const nr = cr + dr;
            const nc = cc + dc;
            if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS && !next[nr][nc].revealed) {
              stack.push([nr, nc]);
            }
          }
        }
      }
    }

    const unrevealedSafe = next
      .flat()
      .filter((item) => !item.isMine && !item.revealed).length;

    setBoard(next);
    if (unrevealedSafe === 0) {
      sound.playUnlock();
      setStatus('won');
    }
  };

  const toggleFlag = (e: React.MouseEvent, r: number, c: number) => {
    e.preventDefault();
    if (status !== 'playing') return;
    const cell = board[r][c];
    if (cell.revealed) return;
    if (!started) setStarted(true);
    sound.playClick();
    const next = board.map((row) => row.map((item) => ({ ...item })));
    next[r][c].flagged = !next[r][c].flagged;
    setBoard(next);
  };

  const flagsCount = board.flat().filter((c) => c.flagged).length;

  return (
    <div className="flex flex-col items-center justify-center h-full bg-[#1b1b1b] text-slate-200 select-none p-4">
      <div className="rounded-xl bg-[#242424] border border-white/10 p-4 shadow-2xl space-y-3">
        {/* Header */}
        <div className="flex items-center justify-between px-2 py-1.5 rounded-lg bg-[#161616] border border-white/10 font-mono text-sm">
          <div className="flex items-center gap-1.5 text-rose-400">
            <Bomb className="w-4 h-4" />
            <span>{String(Math.max(0, MINES - flagsCount)).padStart(2, '0')}</span>
          </div>

          <button
            type="button"
            onClick={reset}
            className="px-2.5 py-1 rounded bg-white/10 hover:bg-white/15 text-xs font-sans font-medium text-white flex items-center gap-1 cursor-default"
            title="Restart"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {status === 'won' ? 'You Win!' : status === 'lost' ? 'Boom!' : 'Reset'}
          </button>

          <div className="text-sky-400">{String(seconds).padStart(3, '0')}s</div>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-9 gap-1 bg-[#141414] p-2 rounded-lg border border-white/10">
          {board.map((row, r) =>
            row.map((cell, c) => (
              <button
                key={`${r}-${c}`}
                type="button"
                onClick={() => reveal(r, c)}
                onContextMenu={(e) => toggleFlag(e, r, c)}
                className={`w-8 h-8 rounded flex items-center justify-center text-xs font-bold transition-colors cursor-default ${
                  cell.revealed
                    ? cell.isMine
                      ? 'bg-rose-600/80 text-white'
                      : 'bg-[#1f1f1f] border border-white/5'
                    : 'bg-[#333333] hover:bg-[#3f3f3f] border border-white/10 shadow-sm'
                }`}
              >
                {cell.revealed ? (
                  cell.isMine ? (
                    <Bomb className="w-4 h-4" />
                  ) : cell.adj > 0 ? (
                    <span className={NUM_COLORS[cell.adj]}>{cell.adj}</span>
                  ) : null
                ) : cell.flagged ? (
                  <Flag className="w-3.5 h-3.5 text-amber-400" />
                ) : null}
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
