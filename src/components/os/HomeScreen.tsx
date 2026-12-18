import React, { useEffect, useState } from 'react';
import { og } from '@opengamehq/sdk';
import { Maximize, Trash2 } from 'lucide-react';
import { sound } from '../../utils/sound';

export interface SaveSlotMeta {
  slotId: number;
  occupied: boolean;
  updatedAt: string;
  playTimeSec: number;
  openAppsCount: number;
}

interface HomeScreenProps {
  gameTitle: string;
  slots: SaveSlotMeta[];
  onSelectSlot: (slotId: number) => void;
  onDeleteSlot: (slotId: number) => void;
}

const formatDuration = (sec: number) => {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}m ${s.toString().padStart(2, '0')}s`;
};

export const HomeScreen: React.FC<HomeScreenProps> = ({
  gameTitle,
  slots,
  onSelectSlot,
  onDeleteSlot,
}) => {
  const [view, setView] = useState<'main' | 'slots'>('main');
  const [fullPrompt, setFullPrompt] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const update = () =>
      setIsFullscreen(og.fullscreen.active || !!document.fullscreenElement);
    const stop = og.fullscreen.onChange(update);
    document.addEventListener('fullscreenchange', update);
    og.ready();
    return () => {
      stop();
      document.removeEventListener('fullscreenchange', update);
    };
  }, []);

  // On OpenGame only the page around the game can go fullscreen, so ask it.
  const goFullscreen = () => {
    sound.playClick();
    if (og.env.connected) og.fullscreen.request();
    else document.documentElement.requestFullscreen?.().catch(() => {});
  };

  const latestOccupied = [...slots]
    .filter((s) => s.occupied)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0];

  const firstEmpty = slots.find((s) => !s.occupied);

  const handleNewGame = () => {
    if (firstEmpty) {
      sound.playUnlock();
      onSelectSlot(firstEmpty.slotId);
    } else {
      sound.playError();
      setFullPrompt(true);
      setView('slots');
    }
  };

  return (
    <div className="relative w-full h-full bg-[#05070c] text-white overflow-hidden select-none">
      {/* Cinematic Background */}
      <img
        src="./wallpaper.jpg"
        alt=""
        className="absolute inset-0 w-full h-full object-cover opacity-50 scale-105 pointer-events-none"
      />
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(90deg, rgba(3,5,10,0.94) 0%, rgba(3,5,10,0.72) 45%, rgba(3,5,10,0.28) 100%), linear-gradient(180deg, rgba(3,5,10,0.4) 0%, transparent 30%, rgba(3,5,10,0.85) 100%)',
        }}
      />

      {/* Subtle atmospheric glow */}
      <div className="absolute -left-24 top-1/3 w-96 h-96 rounded-full bg-sky-500/10 blur-[120px] pointer-events-none" />

      {/* Left-Aligned AAA Menu Rail */}
      <div className="relative z-10 h-full flex flex-col justify-between px-10 sm:px-20 py-14 max-w-4xl">
        <div />

        <div className="space-y-12">
          {/* Title Lockup */}
          <div className="space-y-3">
            <h1 className="text-6xl sm:text-8xl font-extralight tracking-[0.22em] text-white uppercase drop-shadow-[0_8px_32px_rgba(0,0,0,0.8)]">
              {gameTitle}
            </h1>
            <div className="h-[1px] w-32 bg-gradient-to-r from-sky-400/80 to-transparent" />
          </div>

          {/* Menu Options */}
          {view === 'main' ? (
            <nav className="flex flex-col items-start gap-2">
              {latestOccupied && (
                <button
                  type="button"
                  onClick={() => {
                    sound.playUnlock();
                    onSelectSlot(latestOccupied.slotId);
                  }}
                  className="group flex items-center gap-4 py-2 text-left cursor-pointer"
                >
                  <span className="w-0 group-hover:w-6 h-[2px] bg-sky-400 transition-all duration-200" />
                  <span className="text-xl sm:text-2xl font-light tracking-[0.14em] text-white group-hover:text-sky-300 transition-colors uppercase">
                    Continue
                  </span>
                  <span className="text-xs tracking-widest text-slate-400 uppercase">
                    Slot {latestOccupied.slotId}
                  </span>
                </button>
              )}

              <button
                type="button"
                onClick={handleNewGame}
                className="group flex items-center gap-4 py-2 text-left cursor-pointer"
              >
                <span className="w-0 group-hover:w-6 h-[2px] bg-sky-400 transition-all duration-200" />
                <span className="text-xl sm:text-2xl font-light tracking-[0.14em] text-slate-200 group-hover:text-white transition-colors uppercase">
                  New Game
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  setFullPrompt(false);
                  setView('slots');
                }}
                className="group flex items-center gap-4 py-2 text-left cursor-pointer"
              >
                <span className="w-0 group-hover:w-6 h-[2px] bg-sky-400 transition-all duration-200" />
                <span className="text-xl sm:text-2xl font-light tracking-[0.14em] text-slate-300 group-hover:text-white transition-colors uppercase">
                  Load Slot
                </span>
              </button>
            </nav>
          ) : (
            <div className="space-y-4 max-w-md animate-window-open">
              <div className="text-xs tracking-[0.2em] uppercase text-slate-400 mb-2">
                Select Save Slot
              </div>

              {fullPrompt && !firstEmpty && (
                <div className="px-4 py-2.5 rounded-sm bg-rose-500/15 border-l-2 border-rose-400 text-xs text-rose-200">
                  All 3 save slots are full. Delete an old save first to start a new game.
                </div>
              )}

              <div className="space-y-2.5">
                {slots.map((slot) => (
                  <div
                    key={slot.slotId}
                    onClick={() => {
                      sound.playUnlock();
                      onSelectSlot(slot.slotId);
                    }}
                    className="group flex items-center justify-between px-5 py-3.5 rounded-sm bg-white/[0.04] hover:bg-white/[0.09] border-l-2 border-white/15 hover:border-sky-400 transition-all cursor-pointer"
                  >
                    <div>
                      <div className="text-sm font-medium tracking-[0.12em] uppercase text-white">
                        Slot 0{slot.slotId}
                      </div>
                      <div className="text-xs text-slate-400 mt-0.5">
                        {slot.occupied
                          ? `${formatDuration(slot.playTimeSec)}  •  ${new Date(
                            slot.updatedAt
                          ).toLocaleString([], {
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}`
                          : 'Empty'}
                      </div>
                    </div>

                    {slot.occupied && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          sound.playClick();
                          onDeleteSlot(slot.slotId);
                        }}
                        title="Delete Save"
                        className="p-2 text-slate-500 hover:text-rose-400 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  setFullPrompt(false);
                  setView('main');
                }}
                className="text-xs tracking-[0.18em] uppercase text-slate-400 hover:text-white pt-2 cursor-pointer"
              >
                ← Back
              </button>
            </div>
          )}
        </div>

        <div className="h-5">
          {!isFullscreen && (
            <button
              type="button"
              onClick={goFullscreen}
              className="flex items-center gap-2.5 text-xs tracking-[0.18em] uppercase text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              <Maximize className="w-4 h-4 text-sky-400" />
              Best played in fullscreen
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
