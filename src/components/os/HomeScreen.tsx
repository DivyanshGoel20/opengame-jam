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
      {/* Key art, with the UNSENT lettering painted into its top */}
      <img
        src="./home/key_art.avif"
        alt=""
        className="absolute inset-0 w-full h-full object-cover object-top pointer-events-none"
      />
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 34% 42% at 8% 42%, rgba(3,5,10,0.8) 0%, transparent 100%), linear-gradient(0deg, rgba(3,5,10,0.85) 0%, transparent 16%)',
        }}
      />

      {/* Shifts thin rows sideways, so the menu tears like the title lettering */}
      <svg className="absolute w-0 h-0" aria-hidden="true">
        <filter id="menu-tear" x="-5%" y="0" width="110%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.002 0.22" numOctaves="2" seed="7" />
          <feDisplacementMap in="SourceGraphic" scale="7" xChannelSelector="R" yChannelSelector="A" />
        </filter>
      </svg>

      <h1 className="sr-only">{gameTitle}</h1>

      <div className="relative z-10 h-full flex flex-col justify-between px-10 sm:px-20 pt-[30vh] pb-10 max-w-4xl">
        <div>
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
                  <span className="menu-type menu-type-item text-white group-hover:text-sky-300 transition-colors">
                    Continue
                  </span>
                  <span className="menu-type menu-type-small text-lg text-slate-300">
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
                <span className="menu-type menu-type-item text-white group-hover:text-sky-300 transition-colors">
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
                <span className="menu-type menu-type-item text-white group-hover:text-sky-300 transition-colors">
                  Load Slot
                </span>
              </button>
            </nav>
          ) : (
            <div className="space-y-4 max-w-md animate-window-open">
              <div className="menu-type menu-type-small text-2xl text-white mb-2">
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
                    className="group flex items-center justify-between px-5 py-3.5 rounded-sm bg-black/60 hover:bg-black/80 border-l-2 border-white/15 hover:border-sky-400 transition-all cursor-pointer"
                  >
                    <div>
                      <div className="menu-type menu-type-small text-xl text-white">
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
                className="menu-type menu-type-small text-xl text-slate-200 hover:text-sky-300 px-4 py-1.5 rounded-sm bg-black/75 cursor-pointer"
              >
                ← Back
              </button>
            </div>
          )}
        </div>

        <div className="h-7">
          {!isFullscreen && (
            <button
              type="button"
              onClick={goFullscreen}
              className="flex items-center gap-2.5 menu-type menu-type-small text-xl text-slate-200 hover:text-sky-300 transition-colors cursor-pointer"
            >
              <Maximize className="w-5 h-5 text-sky-400" />
              Best played in fullscreen
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
