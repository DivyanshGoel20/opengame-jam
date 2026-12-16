import React, { useEffect, useState } from 'react';
import { ArrowRight, Lock, ShieldAlert, StickyNote } from 'lucide-react';
import { LAPTOP_CONFIG } from '../../data/caseData';
import { sound } from '../../utils/sound';

interface LockScreenProps {
  onUnlock: () => void;
}

export const LockScreen: React.FC<LockScreenProps> = ({ onUnlock }) => {
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);
  const [now, setNow] = useState(() => new Date());
  const [showHint, setShowHint] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin.trim() === LAPTOP_CONFIG.lockPassword) {
      sound.playUnlock();
      onUnlock();
    } else {
      sound.playError();
      setError(true);
      setPin('');
      window.setTimeout(() => setError(false), 700);
    }
  };

  const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const dateStr = now.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' });

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-between py-14 px-6 bg-slate-950 overflow-hidden">
      {/* Realistic abstract dark-glass wallpaper */}
      <div
        className="absolute inset-0 scale-105"
        style={{
          background:
            'radial-gradient(circle at 20% 25%, rgba(56, 189, 248, 0.28), transparent 45%), radial-gradient(circle at 80% 70%, rgba(168, 85, 247, 0.26), transparent 50%), radial-gradient(circle at 50% 50%, #0f172a 0%, #020617 100%)',
        }}
      />
      <div className="absolute inset-0 backdrop-blur-2xl bg-black/35" />

      {/* Top Clock */}
      <div className="relative z-10 text-center mt-4">
        <div className="text-7xl sm:text-8xl font-light tracking-tight text-white drop-shadow-lg">
          {timeStr}
        </div>
        <div className="text-lg sm:text-xl font-normal text-slate-200/90 mt-2">{dateStr}</div>
      </div>

      {/* Center Login Card */}
      <div className="relative z-10 flex flex-col items-center w-full max-w-xs">
        <div className="w-24 h-24 rounded-full bg-gradient-to-br from-sky-400 to-indigo-600 p-0.5 shadow-2xl mb-4">
          <div className="w-full h-full rounded-full bg-slate-900/90 flex items-center justify-center text-3xl font-semibold text-white">
            {LAPTOP_CONFIG.ownerName
              .split(' ')
              .map((n: string) => n[0])
              .join('')}
          </div>
        </div>

        <h1 className="text-2xl font-medium text-white tracking-wide">{LAPTOP_CONFIG.ownerName}</h1>
        <p className="text-xs text-slate-400 mt-0.5 mb-5">{LAPTOP_CONFIG.laptopName} • Locked</p>

        <form onSubmit={handleSubmit} className="w-full">
          <div
            className={`flex items-center rounded-lg bg-white/10 backdrop-blur-md border transition-all ${
              error
                ? 'border-rose-500 ring-2 ring-rose-500/40 animate-pulse'
                : 'border-white/20 focus-within:border-sky-400/70 focus-within:bg-white/15'
            }`}
          >
            <Lock className="w-4 h-4 text-slate-400 ml-3 shrink-0" />
            <input
              type="password"
              value={pin}
              onChange={(e) => {
                sound.playKeyTick();
                setPin(e.target.value);
              }}
              placeholder="Enter PIN (1042)"
              autoFocus
              className="w-full bg-transparent px-3 py-2.5 text-sm text-white placeholder-slate-400 focus:outline-none tracking-widest"
            />
            <button
              type="submit"
              title="Sign in"
              className="mr-1.5 p-1.5 rounded-md bg-white/10 hover:bg-sky-500/80 text-white transition-colors cursor-pointer"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          {error && (
            <p className="text-xs text-rose-400 text-center mt-2">
              Incorrect PIN. Try again or check the sticky note.
            </p>
          )}
        </form>

        <button
          type="button"
          onClick={() => {
            sound.playClick();
            setShowHint((v) => !v);
          }}
          className="mt-4 inline-flex items-center gap-1.5 text-xs text-slate-300/80 hover:text-white transition-colors cursor-pointer"
        >
          <StickyNote className="w-3.5 h-3.5 text-amber-300" />
          {showHint ? 'Hide Sticky Note' : 'View Sticky Note on Bezel'}
        </button>

        {showHint && (
          <div className="mt-3 w-full rounded-lg bg-amber-200/95 text-slate-900 p-3 text-xs shadow-xl border border-amber-300/80 font-medium">
            <div className="font-bold text-[11px] uppercase tracking-wider text-amber-900/80 mb-1">
              Sticky Note
            </div>
            {LAPTOP_CONFIG.lockHint}
          </div>
        )}
      </div>

      {/* Bottom Case Banner */}
      <div className="relative z-10 flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 backdrop-blur-md text-xs text-slate-300">
        <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
        <span>Evidence Device • Session Recorded</span>
      </div>
    </div>
  );
};
