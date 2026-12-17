import React, { useEffect, useRef, useState } from 'react';
import { sound } from '../../utils/sound';

interface IntroCutsceneProps {
  onComplete: () => void;
}

/**
 * True slanted/diagonal manga comic panels in a 1000x680 coordinate space.
 * Each panel has an asymmetric polygon cut with clean white manga gutters & bold black ink borders.
 */
const MANGA_PANELS = [
  {
    id: 'p1',
    src: './intro/panel_1.jpg',
    points: '18,18 575,18 535,325 18,350',
    imgBox: { x: 18, y: 18, w: 560, h: 335 },
  },
  {
    id: 'p2',
    src: './intro/panel_2.jpg',
    points: '592,18 982,18 982,295 552,322',
    imgBox: { x: 550, y: 18, w: 435, h: 308 },
  },
  {
    id: 'p3',
    src: './intro/panel_3.jpg',
    points: '18,368 485,342 440,662 18,662',
    imgBox: { x: 18, y: 340, w: 470, h: 325 },
  },
  {
    id: 'p4',
    src: './intro/panel_4.jpg',
    points: '502,340 982,312 982,662 458,662',
    imgBox: { x: 455, y: 310, w: 530, h: 355 },
  },
];

export const IntroCutscene: React.FC<IntroCutsceneProps> = ({ onComplete }) => {
  const [visibleCount, setVisibleCount] = useState(1);
  const [booting, setBooting] = useState(false);
  const [bootProgress, setBootProgress] = useState(0);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  const advance = () => {
    if (booting) return;
    if (visibleCount < MANGA_PANELS.length) {
      sound.playClick();
      setVisibleCount((c) => c + 1);
    } else {
      sound.playUnlock();
      setBooting(true);
    }
  };

  useEffect(() => {
    if (booting) return;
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
    if (!booting) return;
    const start = Date.now();
    const duration = 1750;
    const timer = window.setInterval(() => {
      const pct = Math.min(100, Math.round(((Date.now() - start) / duration) * 100));
      setBootProgress(pct);
      if (pct >= 100) {
        window.clearInterval(timer);
        window.setTimeout(() => onCompleteRef.current(), 180);
      }
    }, 30);
    return () => window.clearInterval(timer);
  }, [booting]);

  if (booting) {
    return (
      <div className="w-full h-full bg-black flex flex-col items-center justify-center gap-10 select-none animate-window-open">
        <svg viewBox="0 0 24 24" className="w-20 h-20">
          <rect x="2" y="2" width="9" height="9" rx="1" fill="#60cdff" />
          <rect x="13" y="2" width="9" height="9" rx="1" fill="#4cc2ff" />
          <rect x="2" y="13" width="9" height="9" rx="1" fill="#0078d4" />
          <rect x="13" y="13" width="9" height="9" rx="1" fill="#2899f5" />
        </svg>

        <div className="w-56 space-y-2.5 text-center">
          <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full bg-[#0078d4] transition-all duration-75"
              style={{ width: `${bootProgress}%` }}
            />
          </div>
          <div className="text-[11px] tracking-[0.2em] uppercase text-slate-400">
            Starting Windows
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      onClick={advance}
      className="relative w-full h-full bg-[#09090b] flex items-center justify-center p-3 sm:p-6 select-none cursor-pointer overflow-hidden"
    >
      {/* Crisp Manga Comic Sheet */}
      <div className="w-full max-w-5xl aspect-[1000/680] max-h-[90vh] bg-[#f4f1ea] shadow-[0_24px_80px_rgba(0,0,0,0.9)] rounded-sm overflow-hidden">
        <svg viewBox="0 0 1000 680" className="w-full h-full block">
          <defs>
            {MANGA_PANELS.map((p) => (
              <clipPath key={`clip-${p.id}`} id={`clip-${p.id}`}>
                <polygon points={p.points} />
              </clipPath>
            ))}
          </defs>

          {MANGA_PANELS.map((p, idx) => {
            const shown = idx < visibleCount;
            // Zoom slightly (1.18x) to crop out any white margin baked into source images
            const padX = p.imgBox.w * 0.09;
            const padY = p.imgBox.h * 0.09;
            return (
              <g
                key={p.id}
                style={{
                  opacity: shown ? 1 : 0,
                  transition: 'opacity 380ms ease-out',
                }}
              >
                <g clipPath={`url(#clip-${p.id})`}>
                  <image
                    href={p.src}
                    x={p.imgBox.x - padX}
                    y={p.imgBox.y - padY}
                    width={p.imgBox.w + padX * 2}
                    height={p.imgBox.h + padY * 2}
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
    </div>
  );
};
