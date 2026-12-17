import React, { useState } from 'react';
import { Clock, Monitor, Play, Plus, Trash2 } from 'lucide-react';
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
  const [showSlots, setShowSlots] = useState(false);

  const latestOccupied = [...slots]
    .filter((s) => s.occupied)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0];

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center bg-[#030712] text-white overflow-hidden select-none px-6">
      {/* Atmospheric background */}
      <img
        src="./wallpaper.jpg"
        alt=""
        className="absolute inset-0 w-full h-full object-cover opacity-35 blur-sm scale-105 pointer-events-none"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-black/65 via-slate-950/70 to-black/90 pointer-events-none" />

      <div className="relative z-10 w-full max-w-xl flex flex-col items-center text-center space-y-8 animate-window-open">
        {/* Title */}
        <div className="space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[11px] uppercase tracking-[0.25em] text-sky-300">
            <Monitor className="w-3.5 h-3.5" />
            Desktop Mystery
          </div>
          <h1 className="text-5xl sm:text-6xl font-bold tracking-tight text-white drop-shadow-[0_4px_24px_rgba(56,189,248,0.25)]">
            {gameTitle}
          </h1>
          <p className="text-sm text-slate-400 max-w-md mx-auto">
            She dropped her laptop. Everything she left behind is still open.
          </p>
        </div>

        {/* Main Actions */}
        {!showSlots ? (
          <div className="flex flex-col items-center gap-3 w-full max-w-xs">
            <button
              type="button"
              onClick={() => {
                sound.playUnlock();
                onSelectSlot(latestOccupied ? latestOccupied.slotId : 1);
              }}
              className="w-full py-3.5 px-6 rounded-xl bg-[#0078d4] hover:bg-[#1084e0] text-white font-semibold text-sm flex items-center justify-center gap-2.5 shadow-[0_0_32px_rgba(0,120,212,0.4)] transition-all cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              {latestOccupied ? `Continue (Slot ${latestOccupied.slotId})` : 'Play'}
            </button>

            <button
              type="button"
              onClick={() => {
                sound.playClick();
                setShowSlots(true);
              }}
              className="w-full py-3 px-6 rounded-xl bg-white/8 hover:bg-white/12 border border-white/15 text-slate-200 font-medium text-sm transition-colors cursor-pointer"
            >
              Save Slots
            </button>
          </div>
        ) : (
          <div className="w-full space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {slots.map((slot) => (
                <div
                  key={slot.slotId}
                  onClick={() => {
                    sound.playUnlock();
                    onSelectSlot(slot.slotId);
                  }}
                  className="group relative rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 hover:border-sky-400/50 p-4 text-left transition-all cursor-pointer flex flex-col justify-between min-h-[124px]"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-sky-300">
                      Slot {slot.slotId}
                    </span>
                    {slot.occupied && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          sound.playClick();
                          onDeleteSlot(slot.slotId);
                        }}
                        title="Delete Save"
                        className="p-1 rounded hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  {slot.occupied ? (
                    <div className="space-y-1 mt-3">
                      <div className="text-xs font-medium text-white">Saved Session</div>
                      <div className="flex items-center gap-1 text-[11px] text-slate-400">
                        <Clock className="w-3 h-3" />
                        <span>{formatDuration(slot.playTimeSec)}</span>
                      </div>
                      <div className="text-[10px] text-slate-500">
                        {new Date(slot.updatedAt).toLocaleString([], {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1.5 text-xs text-slate-400 mt-4">
                      <Plus className="w-3.5 h-3.5" />
                      <span>New Game</span>
                    </div>
                  )}
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                sound.playClick();
                setShowSlots(false);
              }}
              className="text-xs text-slate-400 hover:text-white pt-1 cursor-pointer"
            >
              ← Back
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
