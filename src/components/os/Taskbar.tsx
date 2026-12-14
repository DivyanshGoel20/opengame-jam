import React, { useEffect, useState } from 'react';
import {
  BatteryCharging,
  Bell,
  ChevronUp,
  CloudSun,
  Maximize2,
  Minimize2,
  Search,
  Volume2,
  VolumeX,
  Wifi,
} from 'lucide-react';
import type { AppId, WindowState } from '../../types/os';
import type { AppCatalogItem } from './StartMenu';
import { sound } from '../../utils/sound';

interface TaskbarProps {
  apps: AppCatalogItem[];
  windows: WindowState[];
  activeWindowId: string | null;
  startOpen: boolean;
  muted: boolean;
  isFullscreen: boolean;
  unreadNotifications: number;
  onToggleStart: () => void;
  onAppClick: (appId: AppId) => void;
  onToggleMute: () => void;
  onToggleFullscreen: () => void;
  onShowDesktop: () => void;
  onOpenMessages: () => void;
}

export const Taskbar: React.FC<TaskbarProps> = ({
  apps,
  windows,
  activeWindowId,
  startOpen,
  muted,
  isFullscreen,
  unreadNotifications,
  onToggleStart,
  onAppClick,
  onToggleMute,
  onToggleFullscreen,
  onShowDesktop,
  onOpenMessages,
}) => {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const timeStr = now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  const dateStr = now.toLocaleDateString([], {
    month: 'numeric',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className="fixed bottom-0 left-0 right-0 h-12 pl-3 pr-0 bg-[#1c1c1c]/85 backdrop-blur-2xl border-t border-white/10 flex items-center justify-between z-[9999]"
    >
      {/* Left: Windows 11 Weather Widget */}
      <div className="hidden md:flex items-center gap-2 px-2.5 py-1 rounded-md hover:bg-white/10 transition-colors cursor-default min-w-[150px]">
        <CloudSun className="w-5 h-5 text-amber-300 shrink-0" />
        <div className="leading-tight">
          <div className="text-xs font-medium text-white">18°C</div>
          <div className="text-[10px] text-slate-300">Mostly clear</div>
        </div>
      </div>

      {/* Center Dock */}
      <div className="flex items-center gap-1 mx-auto md:mx-0">
        {/* Authentic Windows 11 Start Button */}
        <button
          type="button"
          onClick={() => {
            sound.playClick();
            onToggleStart();
          }}
          className={`w-10 h-10 rounded-[6px] flex items-center justify-center transition-colors cursor-default ${
            startOpen ? 'bg-white/15' : 'hover:bg-white/10'
          }`}
          title="Start"
        >
          <svg viewBox="0 0 24 24" className="w-5 h-5">
            <rect x="2" y="2" width="9" height="9" rx="1" fill="#60cdff" />
            <rect x="13" y="2" width="9" height="9" rx="1" fill="#4cc2ff" />
            <rect x="2" y="13" width="9" height="9" rx="1" fill="#0078d4" />
            <rect x="13" y="13" width="9" height="9" rx="1" fill="#2899f5" />
          </svg>
        </button>

        {/* Windows 11 Search Pill */}
        <button
          type="button"
          onClick={() => {
            sound.playClick();
            onToggleStart();
          }}
          className="hidden sm:flex items-center gap-2 h-8 px-3 mx-0.5 rounded-full bg-white/10 hover:bg-white/15 border border-white/10 text-xs text-slate-200 transition-colors cursor-default"
          title="Search"
        >
          <Search className="w-3.5 h-3.5 text-slate-300" />
          <span className="pr-4 text-slate-300">Search</span>
        </button>

        {/* App Icons */}
        {apps.map((app) => {
          const openWins = windows.filter((w) => w.appId === app.id);
          const isOpen = openWins.length > 0;
          const isFocused = openWins.some((w) => w.id === activeWindowId && !w.isMinimized);

          return (
            <button
              key={app.id}
              type="button"
              onClick={() => {
                sound.playClick();
                onAppClick(app.id);
              }}
              title={app.name}
              className={`relative w-10 h-10 rounded-[6px] flex items-center justify-center transition-all cursor-default ${
                isFocused
                  ? 'bg-white/15'
                  : isOpen
                  ? 'bg-white/5 hover:bg-white/10'
                  : 'hover:bg-white/10'
              }`}
            >
              <div className="scale-90">{app.icon}</div>
              {isOpen && (
                <span
                  className={`absolute bottom-0.5 rounded-full transition-all ${
                    isFocused ? 'w-4 h-[3px] bg-[#60cdff]' : 'w-1.5 h-[3px] bg-slate-400'
                  }`}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Right: Windows 11 System Tray */}
      <div className="flex items-center h-full min-w-[150px] justify-end">
        <button
          type="button"
          className="hidden sm:flex p-1.5 rounded hover:bg-white/10 text-slate-300 cursor-default"
          title="Show hidden icons"
        >
          <ChevronUp className="w-3.5 h-3.5" />
        </button>

        {/* Quick Settings Pill */}
        <div className="flex items-center gap-2 px-2 py-1.5 rounded-md hover:bg-white/10 transition-colors">
          <Wifi className="w-3.5 h-3.5 text-slate-200" />
          <button
            type="button"
            onClick={onToggleMute}
            className="text-slate-200 cursor-default"
            title={muted ? 'Unmute' : 'Mute'}
          >
            {muted ? (
              <VolumeX className="w-3.5 h-3.5 text-rose-400" />
            ) : (
              <Volume2 className="w-3.5 h-3.5" />
            )}
          </button>
          <BatteryCharging className="w-4 h-4 text-slate-200" />
          <button
            type="button"
            onClick={onToggleFullscreen}
            className="text-slate-200 hover:text-white cursor-default ml-0.5"
            title={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
          >
            {isFullscreen ? (
              <Minimize2 className="w-3.5 h-3.5" />
            ) : (
              <Maximize2 className="w-3.5 h-3.5" />
            )}
          </button>
        </div>

        {/* Clock & Date + Notifications */}
        <button
          type="button"
          onClick={onOpenMessages}
          className="flex items-center gap-2 px-2 py-1 rounded-md hover:bg-white/10 transition-colors cursor-default"
          title="Notifications"
        >
          <div className="text-right leading-tight">
            <div className="text-[11px] text-white">{timeStr}</div>
            <div className="text-[11px] text-white">{dateStr}</div>
          </div>
          <div className="relative">
            <Bell className="w-3.5 h-3.5 text-slate-300" />
            {unreadNotifications > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-[#60cdff]" />
            )}
          </div>
        </button>

        {/* Far-right Show Desktop Sliver */}
        <button
          type="button"
          onClick={onShowDesktop}
          title="Show desktop"
          className="w-2.5 h-full ml-1 border-l border-white/10 hover:bg-white/15 transition-colors cursor-default"
        />
      </div>
    </div>
  );
};
