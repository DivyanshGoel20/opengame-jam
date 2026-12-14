import React, { useState } from 'react';
import { Lock, Power, Search } from 'lucide-react';
import type { AppId } from '../../types/os';
import { CASE_CONFIG } from '../../data/caseData';
import { sound } from '../../utils/sound';

export interface AppCatalogItem {
  id: AppId;
  name: string;
  subtitle: string;
  icon: React.ReactNode;
}

interface StartMenuProps {
  isOpen: boolean;
  apps: AppCatalogItem[];
  onOpenApp: (appId: AppId) => void;
  onLock: () => void;
  onClose: () => void;
}

export const StartMenu: React.FC<StartMenuProps> = ({
  isOpen,
  apps,
  onOpenApp,
  onLock,
  onClose,
}) => {
  const [query, setQuery] = useState('');

  if (!isOpen) return null;

  const filtered = apps.filter(
    (a) =>
      a.name.toLowerCase().includes(query.toLowerCase()) ||
      a.subtitle.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className="fixed bottom-14 left-1/2 -translate-x-1/2 w-[520px] max-w-[94vw] rounded-2xl bg-slate-900/90 backdrop-blur-2xl border border-white/15 shadow-[0_24px_72px_rgba(0,0,0,0.75)] z-[9998] overflow-hidden animate-window-open"
    >
      <div className="p-5 space-y-5">
        {/* Search */}
        <div className="flex items-center gap-2.5 px-3.5 py-2 rounded-full bg-slate-950/70 border border-white/10 focus-within:border-sky-400/60">
          <Search className="w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search apps, files, and clues..."
            autoFocus
            className="w-full bg-transparent text-sm text-white placeholder-slate-400 focus:outline-none"
          />
        </div>

        {/* Pinned Apps */}
        <div>
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3 px-1">
            Installed Applications
          </div>
          <div className="grid grid-cols-4 gap-2">
            {filtered.map((app) => (
              <button
                key={app.id}
                type="button"
                onClick={() => {
                  sound.playClick();
                  onOpenApp(app.id);
                  onClose();
                }}
                className="flex flex-col items-center gap-2 p-3 rounded-xl hover:bg-white/10 transition-colors cursor-pointer group"
              >
                <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center group-hover:scale-105 transition-transform">
                  {app.icon}
                </div>
                <span className="text-xs text-slate-200 font-medium text-center leading-tight">
                  {app.name}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="px-5 py-3 bg-slate-950/70 border-t border-white/10 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-sky-400 to-indigo-600 flex items-center justify-center text-xs font-bold">
            {CASE_CONFIG.ownerName
              .split(' ')
              .map((n) => n[0])
              .join('')}
          </div>
          <div>
            <div className="text-xs font-medium text-white">{CASE_CONFIG.ownerName}</div>
            <div className="text-[10px] text-slate-400">{CASE_CONFIG.laptopName}</div>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onLock();
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg hover:bg-white/10 text-xs text-slate-300 transition-colors cursor-pointer"
          >
            <Lock className="w-3.5 h-3.5" />
            Lock
          </button>
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onLock();
            }}
            title="Restart Session"
            className="p-1.5 rounded-lg hover:bg-white/10 text-slate-300 transition-colors cursor-pointer"
          >
            <Power className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
