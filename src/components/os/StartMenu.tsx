import React, { useState } from 'react';
import { FileText, Image as ImageIcon, Power, Search } from 'lucide-react';
import type { AppId } from '../../types/os';
import { LAPTOP_CONFIG } from '../../data/caseData';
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
  onShutDown: () => void;
  onClose: () => void;
}

export const StartMenu: React.FC<StartMenuProps> = ({
  isOpen,
  apps,
  onOpenApp,
  onShutDown,
  onClose,
}) => {
  const [query, setQuery] = useState('');
  const [powerMenuOpen, setPowerMenuOpen] = useState(false);

  if (!isOpen) return null;

  const filtered = apps.filter(
    (a) =>
      a.name.toLowerCase().includes(query.toLowerCase()) ||
      a.subtitle.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className="fixed bottom-14 left-1/2 -translate-x-1/2 w-[560px] max-w-[95vw] rounded-xl bg-[#242424]/92 backdrop-blur-2xl border border-white/15 shadow-[0_24px_72px_rgba(0,0,0,0.75)] z-[9998] overflow-hidden animate-window-open"
    >
      <div className="p-6 space-y-6">
        {/* Windows 11 Search Bar */}
        <div className="flex items-center gap-2.5 px-3.5 py-2 rounded-full bg-[#1a1a1a]/90 border border-white/10 border-b-[#60cdff]/60 focus-within:border-[#60cdff]">
          <Search className="w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search for apps, settings, and documents"
            autoFocus
            className="w-full bg-transparent text-xs text-white placeholder-slate-400 focus:outline-none"
          />
        </div>

        {/* Pinned Apps */}
        <div>
          <div className="flex items-center justify-between mb-3 px-1">
            <span className="text-xs font-semibold text-white">Pinned</span>
          </div>
          <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
            {filtered.map((app) => (
              <button
                key={app.id}
                type="button"
                onClick={() => {
                  sound.playClick();
                  onOpenApp(app.id);
                  onClose();
                }}
                className="flex flex-col items-center gap-1.5 py-2.5 px-1.5 rounded-lg hover:bg-white/10 transition-colors cursor-default"
              >
                <div className="w-9 h-9 flex items-center justify-center">{app.icon}</div>
                <span className="text-[11px] text-slate-100 text-center leading-tight">
                  {app.name}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Recommended Section */}
        <div>
          <div className="text-xs font-semibold text-white mb-2.5 px-1">Recommended</div>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => {
                onOpenApp('explorer');
                onClose();
              }}
              className="flex items-center gap-2.5 p-2 rounded-lg hover:bg-white/10 text-left cursor-default"
            >
              <FileText className="w-5 h-5 text-sky-300 shrink-0" />
              <div className="min-w-0">
                <div className="text-xs text-white truncate">bio_homework.txt</div>
                <div className="text-[10px] text-slate-400">Recently opened</div>
              </div>
            </button>
            <button
              type="button"
              onClick={() => {
                onOpenApp('photos');
                onClose();
              }}
              className="flex items-center gap-2.5 p-2 rounded-lg hover:bg-white/10 text-left cursor-default"
            >
              <ImageIcon className="w-5 h-5 text-cyan-300 shrink-0" />
              <div className="min-w-0">
                <div className="text-xs text-white truncate">IMG_4091_desk.png</div>
                <div className="text-[10px] text-slate-400">Yesterday at 6:15 PM</div>
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="px-6 py-3 bg-[#1c1c1c]/90 border-t border-white/10 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-full bg-[#0078d4] flex items-center justify-center text-[11px] font-semibold text-white">
            {LAPTOP_CONFIG.ownerName
              .split(' ')
              .map((n) => n[0])
              .join('')}
          </div>
          <span className="text-xs text-slate-100">{LAPTOP_CONFIG.ownerName}</span>
        </div>

        <div className="relative">
          {powerMenuOpen && (
            <div className="absolute bottom-10 right-0 w-36 rounded-lg bg-[#2b2b2b] border border-white/15 shadow-2xl py-1 text-xs text-slate-100">
              <button
                type="button"
                onClick={() => {
                  sound.playWindowClose();
                  setPowerMenuOpen(false);
                  onClose();
                  onShutDown();
                }}
                className="w-full text-left px-3 py-2 hover:bg-white/10 flex items-center gap-2 cursor-default"
              >
                <Power className="w-3.5 h-3.5" />
                Shut down
              </button>
            </div>
          )}
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              setPowerMenuOpen((v) => !v);
            }}
            title="Power"
            className="p-2 rounded-md hover:bg-white/10 text-slate-200 transition-colors cursor-default"
          >
            <Power className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
