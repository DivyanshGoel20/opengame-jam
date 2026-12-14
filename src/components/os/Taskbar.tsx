import React, { useEffect, useState } from 'react';
import { BatteryCharging, Bell, LayoutGrid, Volume2, VolumeX, Wifi } from 'lucide-react';
import type { AppId, WindowState } from '../../types/os';
import type { AppCatalogItem } from './StartMenu';
import { sound } from '../../utils/sound';

interface TaskbarProps {
  apps: AppCatalogItem[];
  windows: WindowState[];
  activeWindowId: string | null;
  startOpen: boolean;
  muted: boolean;
  unreadNotifications: number;
  onToggleStart: () => void;
  onAppClick: (appId: AppId) => void;
  onToggleMute: () => void;
  onTriggerDemoAlert: () => void;
}

export const Taskbar: React.FC<TaskbarProps> = ({
  apps,
  windows,
  activeWindowId,
  startOpen,
  muted,
  unreadNotifications,
  onToggleStart,
  onAppClick,
  onToggleMute,
  onTriggerDemoAlert,
}) => {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const dateStr = now.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' });

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className="fixed bottom-0 left-0 right-0 h-12 px-3 bg-slate-950/85 backdrop-blur-2xl border-t border-white/10 flex items-center justify-between z-[9999]"
    >
      {/* Left status pill */}
      <div className="hidden md:flex items-center gap-2 text-[11px] text-slate-400 min-w-[140px]">
        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
        <span>Case #404 Active</span>
      </div>

      {/* Center Dock */}
      <div className="flex items-center gap-1 mx-auto md:mx-0">
        <button
          type="button"
          onClick={() => {
            sound.playClick();
            onToggleStart();
          }}
          className={`w-10 h-9 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
            startOpen ? 'bg-sky-500/25 text-sky-300' : 'hover:bg-white/10 text-sky-400'
          }`}
          title="Start"
        >
          <LayoutGrid className="w-5 h-5" />
        </button>

        <div className="w-px h-5 bg-white/10 mx-1" />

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
              className={`relative w-10 h-9 rounded-lg flex items-center justify-center transition-all cursor-pointer ${
                isFocused
                  ? 'bg-white/15 shadow-inner'
                  : isOpen
                  ? 'bg-white/5 hover:bg-white/10'
                  : 'hover:bg-white/10'
              }`}
            >
              {app.icon}
              {isOpen && (
                <span
                  className={`absolute bottom-0.5 rounded-full transition-all ${
                    isFocused ? 'w-4 h-0.5 bg-sky-400' : 'w-1.5 h-0.5 bg-slate-400'
                  }`}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* System Tray */}
      <div className="flex items-center gap-1.5 min-w-[140px] justify-end">
        <button
          type="button"
          onClick={onToggleMute}
          className="p-1.5 rounded-md hover:bg-white/10 text-slate-300 transition-colors cursor-pointer"
          title={muted ? 'Unmute System Audio' : 'Mute System Audio'}
        >
          {muted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4" />}
        </button>

        <div className="hidden sm:flex items-center gap-1.5 px-1.5 text-slate-300" title="Connected: Home_5G">
          <Wifi className="w-3.5 h-3.5" />
          <BatteryCharging className="w-4 h-4 text-emerald-400" />
        </div>

        <button
          type="button"
          onClick={onTriggerDemoAlert}
          className="relative p-1.5 rounded-md hover:bg-white/10 text-slate-300 transition-colors cursor-pointer"
          title="Case Notifications"
        >
          <Bell className="w-4 h-4" />
          {unreadNotifications > 0 && (
            <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-rose-500" />
          )}
        </button>

        <div className="text-right pl-1.5 leading-tight">
          <div className="text-[11px] font-medium text-slate-100">{timeStr}</div>
          <div className="text-[10px] text-slate-400">{dateStr}</div>
        </div>
      </div>
    </div>
  );
};
