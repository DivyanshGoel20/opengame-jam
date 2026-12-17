import React, { useEffect, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { sound } from '../../utils/sound';

interface IntroCutsceneProps {
  onComplete: () => void;
}

const PANELS = [
  {
    src: './intro/panel_1.jpg',
    caption: '10:48 PM — Walking home alone.',
    gridClass: 'col-span-12 sm:col-span-7 h-44 sm:h-[46%]',
  },
  {
    src: './intro/panel_2.jpg',
    caption: 'Headlights approach from behind.',
    gridClass: 'col-span-12 sm:col-span-5 h-44 sm:h-[46%]',
  },
  {
    src: './intro/panel_3.jpg',
    caption: 'Grabbed at the curb. The laptop slips.',
    gridClass: 'col-span-12 sm:col-span-5 h-44 sm:h-[52%]',
  },
  {
    src: './intro/panel_4.jpg',
    caption: 'You pick up what was left behind.',
    gridClass: 'col-span-12 sm:col-span-7 h-44 sm:h-[52%]',
  },
];

export const IntroCutscene: React.FC<IntroCutsceneProps> = ({ onComplete }) => {
  const [visibleCount, setVisibleCount] = useState(1);
  const [booting, setBooting] = useState(false);
  const [bootProgress, setBootProgress] = useState(0);

  const startBoot = () => {
    if (booting) return;
    sound.playUnlock();
    setBooting(true);
  };

  const advance = () => {
    if (booting) return;
    sound.playClick();
    if (visibleCount < PANELS.length) {
      setVisibleCount((c) => c + 1);
    } else {
      startBoot();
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
        window.setTimeout(onComplete, 180);
      }
    }, 30);
    return () => window.clearInterval(timer);
  }, [booting, onComplete]);

  if (booting) {
    return (
      <div className="w-full h-full bg-black flex flex-col items-center justify-center gap-10 select-none animate-window-open">
        {/* Windows 11 Boot Logo */}
        <svg viewBox="0 0 24 24" className="w-20 h-20">
          <rect x="2" y="2" width="9" height="9" rx="1" fill="#60cdff" />
          <rect x="13" y="2" width="9" height="9" rx="1" fill="#4cc2ff" />
          <rect x="2" y="13" width="9" height="9" rx="1" fill="#0078d4" />
          <rect x="13" y="13" width="9" height="9" rx="1" fill="#2899f5" />
        </svg>

        {/* Loading Bar */}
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
      className="relative w-full h-full bg-[#09090b] flex flex-col items-center justify-center p-3 sm:p-6 select-none cursor-pointer overflow-hidden"
    >
      {/* Asymmetric 4-Panel Manga Page */}
      <div className="w-full max-w-5xl h-[86vh] max-h-[720px] bg-[#f3efe6] p-2.5 sm:p-3.5 rounded-sm shadow-[0_24px_80px_rgba(0,0,0,0.9)] border border-black/40 flex flex-col">
        <div className="flex-1 grid grid-cols-12 gap-2.5 sm:gap-3 content-stretch overflow-hidden">
          {PANELS.map((panel, idx) => {
            const shown = idx < visibleCount;
            return (
              <div
                key={panel.src}
                className={`${panel.gridClass} relative overflow-hidden border-[3px] border-black bg-neutral-900 transition-all duration-500 ${
                  shown ? 'opacity-100 scale-100' : 'opacity-0 scale-95 pointer-events-none'
                }`}
              >
                <img
                  src={panel.src}
                  alt={panel.caption}
                  className="w-full h-full object-cover"
                />
                <div className="absolute bottom-2 left-2 px-2.5 py-1 bg-white/95 border-2 border-black text-[11px] font-bold text-black shadow-md">
                  {panel.caption}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Controls */}
      <div className="mt-3 w-full max-w-5xl flex items-center justify-between px-1">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            sound.playClick();
            startBoot();
          }}
          className="text-[11px] uppercase tracking-[0.2em] text-slate-400 hover:text-white px-3 py-1.5 border border-white/15 rounded-sm bg-white/5 cursor-pointer"
        >
          Skip
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            advance();
          }}
          className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-white bg-[#0078d4] hover:bg-[#1084e0] px-4 py-2 rounded-sm shadow-lg cursor-pointer"
        >
          <span>{visibleCount < PANELS.length ? 'Next Panel' : 'Open Laptop'}</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
