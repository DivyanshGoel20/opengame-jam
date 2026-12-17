import React, { useEffect, useRef, useState } from 'react';
import {
  BatteryCharging,
  Bell,
  ChevronUp,
  CloudSun,
  Maximize2,
  Minimize2,
  Search,
  Sun,
  Volume2,
  VolumeX,
  Wifi,
} from 'lucide-react';
import type { AppId, NotificationToast, WindowState } from '../../types/os';
import type { AppCatalogItem } from './StartMenu';
import { sound } from '../../utils/sound';

interface TaskbarProps {
  apps: AppCatalogItem[];
  windows: WindowState[];
  activeWindowId: string | null;
  startOpen: boolean;
  muted: boolean;
  isFullscreen: boolean;
  screenBrightness: number;
  notifications: NotificationToast[];
  onToggleStart: () => void;
  onAppClick: (appId: AppId) => void;
  onToggleMute: () => void;
  onToggleFullscreen: () => void;
  onChangeBrightness: (val: number) => void;
  onShowDesktop: () => void;
  onClearNotifications: () => void;
  onOpenNotificationApp: (appId: AppId) => void;
}

export const Taskbar: React.FC<TaskbarProps> = ({
  apps,
  windows,
  activeWindowId,
  startOpen,
  muted,
  isFullscreen,
  screenBrightness,
  notifications,
  onToggleStart,
  onAppClick,
  onToggleMute,
  onToggleFullscreen,
  onChangeBrightness,
  onShowDesktop,
  onClearNotifications,
  onOpenNotificationApp,
}) => {
  const [now, setNow] = useState(() => new Date());
  const [quickOpen, setQuickOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const quickRef = useRef<HTMLDivElement | null>(null);
  const notifRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (quickOpen && quickRef.current && !quickRef.current.contains(target)) {
        setQuickOpen(false);
      }
      if (notifOpen && notifRef.current && !notifRef.current.contains(target)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [quickOpen, notifOpen]);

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
          data-start-button="true"
          onClick={() => {
            sound.playClick();
            setQuickOpen(false);
            setNotifOpen(false);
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
          data-start-button="true"
          onClick={() => {
            sound.playClick();
            setQuickOpen(false);
            setNotifOpen(false);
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
                setQuickOpen(false);
                setNotifOpen(false);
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
        <div className="relative" ref={quickRef}>
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              setNotifOpen(false);
              setQuickOpen((v) => !v);
            }}
            className={`flex items-center gap-2 px-2 py-1.5 rounded-md transition-colors cursor-default ${
              quickOpen ? 'bg-white/15' : 'hover:bg-white/10'
            }`}
            title="Quick Settings"
          >
            <Wifi className="w-3.5 h-3.5 text-slate-200" />
            {muted ? (
              <VolumeX className="w-3.5 h-3.5 text-rose-400" />
            ) : (
              <Volume2 className="w-3.5 h-3.5 text-slate-200" />
            )}
            <BatteryCharging className="w-4 h-4 text-slate-200" />
          </button>

          {quickOpen && (
            <div className="absolute bottom-12 right-0 w-72 rounded-xl bg-[#242424]/95 backdrop-blur-2xl border border-white/15 shadow-2xl p-4 space-y-4 text-xs text-slate-100 animate-window-open">
              <div className="grid grid-cols-3 gap-2">
                <div className="p-2.5 rounded-lg bg-[#0078d4] text-white flex flex-col items-center gap-1">
                  <Wifi className="w-4 h-4" />
                  <span className="text-[10px]">Wi-Fi</span>
                </div>
                <button
                  type="button"
                  onClick={onToggleMute}
                  className={`p-2.5 rounded-lg flex flex-col items-center gap-1 transition-colors cursor-default ${
                    !muted ? 'bg-[#0078d4] text-white' : 'bg-white/10 text-slate-300'
                  }`}
                >
                  {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  <span className="text-[10px]">{muted ? 'Muted' : 'Sound'}</span>
                </button>
                <button
                  type="button"
                  onClick={onToggleFullscreen}
                  className={`p-2.5 rounded-lg flex flex-col items-center gap-1 transition-colors cursor-default ${
                    isFullscreen
                      ? 'bg-[#0078d4] text-white'
                      : 'bg-white/10 text-slate-300 hover:bg-white/15'
                  }`}
                >
                  {isFullscreen ? (
                    <Minimize2 className="w-4 h-4" />
                  ) : (
                    <Maximize2 className="w-4 h-4" />
                  )}
                  <span className="text-[10px]">Fullscreen</span>
                </button>
              </div>

              <div className="space-y-1.5 pt-1">
                <div className="flex items-center justify-between text-[11px] text-slate-300">
                  <span className="flex items-center gap-1.5">
                    <Sun className="w-3.5 h-3.5 text-amber-300" />
                    Brightness
                  </span>
                  <span className="font-mono text-white">{screenBrightness}%</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={100}
                  value={screenBrightness}
                  onChange={(e) => onChangeBrightness(Number(e.target.value))}
                  className="w-full accent-[#60cdff] cursor-pointer"
                />
              </div>
            </div>
          )}
        </div>

        {/* Clock & Date + Notification Center */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              setQuickOpen(false);
              setNotifOpen((v) => !v);
            }}
            className={`flex items-center gap-2 px-2 py-1 rounded-md transition-colors cursor-default ${
              notifOpen ? 'bg-white/15' : 'hover:bg-white/10'
            }`}
            title="Notifications"
          >
            <div className="text-right leading-tight">
              <div className="text-[11px] text-white">{timeStr}</div>
              <div className="text-[11px] text-white">{dateStr}</div>
            </div>
            <div className="relative">
              <Bell className="w-3.5 h-3.5 text-slate-300" />
              {notifications.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-[#60cdff]" />
              )}
            </div>
          </button>

          {notifOpen && (
            <div className="absolute bottom-12 right-2 w-80 rounded-xl bg-[#242424]/95 backdrop-blur-2xl border border-white/15 shadow-2xl p-4 text-xs text-slate-100 animate-window-open">
              <div className="flex items-center justify-between mb-3">
                <span className="font-semibold text-white">Notifications</span>
                {notifications.length > 0 && (
                  <button
                    type="button"
                    onClick={onClearNotifications}
                    className="text-[11px] text-[#60cdff] hover:underline cursor-default"
                  >
                    Clear all
                  </button>
                )}
              </div>

              {notifications.length === 0 ? (
                <div className="py-8 text-center text-slate-400">No new notifications</div>
              ) : (
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {notifications.map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => {
                        onOpenNotificationApp(n.appId);
                        setNotifOpen(false);
                      }}
                      className="w-full text-left p-2.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 transition-colors cursor-default"
                    >
                      <div className="font-semibold text-white">{n.title}</div>
                      <div className="text-[11px] text-slate-300 mt-0.5">{n.message}</div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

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
