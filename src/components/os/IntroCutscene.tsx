import React, { useEffect, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { sound } from '../../utils/sound';

interface IntroCutsceneProps {
  onComplete: () => void;
}

const PANELS = [
  {
    src: './intro/panel_1.jpg',
    caption: '10:48 PM — Oak Street',
  },
  {
    src: './intro/panel_2.jpg',
    caption: 'Headlights pull up beside the curb.',
  },
  {
    src: './intro/panel_3.jpg',
    caption: 'A sudden grab. No time to scream.',
  },
  {
    src: './intro/panel_4.jpg',
    caption: 'Taillights vanish into the fog. Only her laptop remains.',
  },
];

export const IntroCutscene: React.FC<IntroCutsceneProps> = ({ onComplete }) => {
  const [index, setIndex] = useState(0);
  const [fadingOut, setFadingOut] = useState(false);

  const advance = () => {
    sound.playClick();
    if (index < PANELS.length - 1) {
      setIndex((i) => i + 1);
    } else {
      setFadingOut(true);
      sound.playUnlock();
      window.setTimeout(onComplete, 450);
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight') {
        e.preventDefault();
        advance();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const panel = PANELS[index];

  return (
    <div
      onClick={advance}
      className={`relative w-full h-full bg-black text-white overflow-hidden select-none cursor-pointer transition-opacity duration-500 ${
        fadingOut ? 'opacity-0' : 'opacity-100'
      }`}
    >
      {/* Manga Panel Frame */}
      <div className="absolute inset-0 flex items-center justify-center p-4 sm:p-10">
        <div className="relative w-full max-w-5xl aspect-video rounded-sm overflow-hidden border-2 border-white/80 shadow-[0_0_60px_rgba(0,0,0,0.95)] bg-black">
          <img
            key={panel.src}
            src={panel.src}
            alt={panel.caption}
            className="w-full h-full object-cover animate-window-open"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/25 pointer-events-none" />

          {/* Manga Narrative Caption Box */}
          <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4">
            <div className="px-4 py-2.5 bg-black/90 border border-white/75 text-xs sm:text-sm tracking-wide text-white shadow-lg">
              {panel.caption}
            </div>

            <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.18em] text-slate-300 bg-black/75 px-3 py-1.5 border border-white/25">
              <span>{index < PANELS.length - 1 ? 'Click to continue' : 'Open Laptop'}</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </div>
          </div>
        </div>
      </div>

      {/* Top-right Panel Progress & Skip */}
      <div className="absolute top-4 right-6 flex items-center gap-4 z-10">
        <div className="flex items-center gap-1.5">
          {PANELS.map((_, i) => (
            <span
              key={i}
              className={`h-1.5 rounded-full transition-all ${
                i === index ? 'w-6 bg-white' : i < index ? 'w-2 bg-white/60' : 'w-2 bg-white/20'
              }`}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            sound.playClick();
            onComplete();
          }}
          className="text-[11px] uppercase tracking-[0.2em] text-slate-400 hover:text-white px-2.5 py-1 border border-white/15 rounded-sm bg-black/60 cursor-pointer"
        >
          Skip
        </button>
      </div>
    </div>
  );
};
