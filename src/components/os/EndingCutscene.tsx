import React, { useEffect, useRef, useState } from 'react';
import { sound } from '../../utils/sound';
import { LaptopLogo } from './LaptopLogo';
import { TearFilter } from './TearFilter';

interface EndingCutsceneProps {
  onMainMenu: () => void;
  onReturnDesktop?: () => void;
}

const ENDING_PANELS = [
  {
    id: 'e1',
    src: './ending/panel_1.webp',
    points: '18,18 525,18 485,335 18,350',
    imgBox: { x: 18, y: 18, w: 510, h: 335 },
  },
  {
    id: 'e2',
    src: './ending/panel_2.webp',
    points: '542,18 982,18 982,315 502,333',
    imgBox: { x: 500, y: 18, w: 484, h: 318 },
  },
  {
    id: 'e3',
    src: './ending/panel_3.webp',
    points: '18,366 982,332 982,662 18,662',
    imgBox: { x: 18, y: 330, w: 964, h: 335 },
  },
];

export const EndingCutscene: React.FC<EndingCutsceneProps> = ({ onMainMenu }) => {
  const [visibleCount, setVisibleCount] = useState(1);
  const [finished, setFinished] = useState(false);
  const onMainMenuRef = useRef(onMainMenu);

  useEffect(() => {
    onMainMenuRef.current = onMainMenu;
  }, [onMainMenu]);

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

  useEffect(() => {
    if (!finished) return;
    const timer = window.setTimeout(() => {
      onMainMenuRef.current();
    }, 9000);
    return () => window.clearTimeout(timer);
  }, [finished]);

  if (finished) {
    return (
      <div
        onClick={() => onMainMenuRef.current()}
        className="fixed inset-0 z-[10000] bg-black flex flex-col items-center justify-center p-6 select-none cursor-pointer overflow-hidden animate-window-open"
      >
        {/* The reunion, held behind the credits */}
        <img
          src="./ending/panel_3.webp"
          alt=""
          className="credits-backdrop absolute top-0 h-full w-auto max-w-none pointer-events-none"
        />
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(0deg, rgba(0,0,0,0.75) 0%, transparent 25%, transparent 80%, rgba(0,0,0,0.6) 100%)',
          }}
        />

        <TearFilter />

        <div className="credits-text absolute inset-y-0 flex flex-col items-center justify-center text-center">
          <div className="credits-in menu-type credits-title text-white">Unsent</div>

          <div
            className="credits-in menu-type menu-type-small credits-label text-slate-300"
            style={{ animationDelay: '0.7s' }}
          >
            A game by
          </div>

          <div className="credits-name">Divyansh Goel</div>

          {/* The message finally leaves */}
          <svg viewBox="0 0 420 70" className="credits-flight" aria-hidden="true">
            <path
              d="M10 44 C 110 70, 230 66, 366 26"
              fill="none"
              stroke="#7dd3fc"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeDasharray="2 10"
            />
            <LaptopLogo x={370} y={0} width={38} height={38} />
          </svg>

          <div
            className="credits-in menu-type menu-type-small credits-thanks text-slate-200"
            style={{ animationDelay: '2.9s' }}
          >
            Thank you for playing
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
