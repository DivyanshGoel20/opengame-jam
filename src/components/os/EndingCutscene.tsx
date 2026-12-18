import React, { useEffect, useState } from 'react';
import { sound } from '../../utils/sound';

interface EndingCutsceneProps {
  onMainMenu: () => void;
  onReturnDesktop: () => void;
}

const ENDING_PANELS = [
  {
    id: 'e1',
    src: './ending/panel_1.jpg',
    points: '18,18 525,18 485,335 18,350',
    imgBox: { x: 18, y: 18, w: 510, h: 335 },
  },
  {
    id: 'e2',
    src: './ending/panel_2.jpg',
    points: '542,18 982,18 982,315 502,333',
    imgBox: { x: 500, y: 18, w: 484, h: 318 },
  },
  {
    id: 'e3',
    src: './ending/panel_3.jpg',
    points: '18,366 982,332 982,662 18,662',
    imgBox: { x: 18, y: 330, w: 964, h: 335 },
  },
];

export const EndingCutscene: React.FC<EndingCutsceneProps> = ({
  onMainMenu,
  onReturnDesktop,
}) => {
  const [visibleCount, setVisibleCount] = useState(1);
  const [finished, setFinished] = useState(false);

  const advance = () => {
    if (finished) return;
    if (visibleCount < ENDING_PANELS.length) {
      sound.playClick();
      setVisibleCount((c) => c + 1);
    } else {
      sound.playUnlock();
      setFinished(true);
    }
  };

  useEffect(() => {
    if (finished) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight') {
        e.preventDefault();
        advance();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  if (finished) {
    return (
      <div className="fixed inset-0 z-[10000] bg-black/95 backdrop-blur-md flex items-center justify-center p-6 select-none animate-window-open">
        <div className="max-w-md w-full rounded-2xl bg-[#14171f] border border-emerald-500/35 p-8 text-center space-y-5 shadow-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-xs font-semibold uppercase tracking-wider">
            Case Closed
          </div>
          <h2 className="text-2xl font-bold text-white">Maya Lin Rescued</h2>
          <p className="text-sm text-slate-300 leading-relaxed">
            Harbor Police arrested Julian Vance at 418 North Harbor Rd, Apt 3B and reunited
            Maya safely with her family.
          </p>
          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={onReturnDesktop}
              className="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-medium text-white cursor-pointer"
            >
              Back to Desktop
            </button>
            <button
              type="button"
              onClick={onMainMenu}
              className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white cursor-pointer"
            >
              Main Menu
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      onClick={advance}
      className="fixed inset-0 z-[10000] bg-[#09090b] flex items-center justify-center p-3 sm:p-6 select-none cursor-pointer overflow-hidden animate-window-open"
    >
      <div className="w-full max-w-5xl aspect-[1000/680] max-h-[90vh] bg-[#f4f1ea] shadow-[0_24px_80px_rgba(0,0,0,0.9)] rounded-sm overflow-hidden">
        <svg viewBox="0 0 1000 680" className="w-full h-full block">
          <defs>
            {ENDING_PANELS.map((p) => (
              <clipPath key={`clip-${p.id}`} id={`clip-${p.id}`}>
                <polygon points={p.points} />
              </clipPath>
            ))}
          </defs>

          {ENDING_PANELS.map((p, idx) => {
            const shown = idx < visibleCount;
            const scale = 1.16;
            const imgW = p.imgBox.w * scale;
            const imgH = p.imgBox.h * scale;
            const imgX = p.imgBox.x - (imgW - p.imgBox.w) / 2;
            const imgY = p.imgBox.y - (imgH - p.imgBox.h) / 2;
            return (
              <g
                key={p.id}
                style={{
                  opacity: shown ? 1 : 0,
                  transition: 'opacity 320ms ease-out',
                }}
              >
                <g clipPath={`url(#clip-${p.id})`}>
                  <image
                    href={p.src}
                    x={imgX}
                    y={imgY}
                    width={imgW}
                    height={imgH}
                    preserveAspectRatio="xMidYMid slice"
                  />
                </g>
                <polygon
                  points={p.points}
                  fill="none"
                  stroke="#09090b"
                  strokeWidth="5"
                  strokeLinejoin="miter"
                />
              </g>
            );
          })}
        </svg>
      </div>

      <div className="absolute bottom-4 right-5 text-[11px] font-mono text-slate-400 bg-black/50 px-3 py-1 rounded-full border border-white/10">
        {visibleCount < ENDING_PANELS.length
          ? `Click to continue (${visibleCount}/${ENDING_PANELS.length})`
          : 'Click to finish'}
      </div>
    </div>
  );
};
