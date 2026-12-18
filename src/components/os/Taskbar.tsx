import React, { useEffect, useRef, useState } from 'react';
import {
  BatteryCharging,
  Bluetooth,
  ChevronUp,
  Clock,
  Cloud,
  CloudSun,
  HardDrive,
  Search,
  ShieldCheck,
  Sun,
  Volume2,
  VolumeX,
  Wifi,
  WifiOff,
} from 'lucide-react';
import type { AppId, WindowState } from '../../types/os';
import type { AppCatalogItem } from './StartMenu';
import { sound } from '../../utils/sound';

export interface CustomClockTime {
  hour: number; // 1-12
  minute: number; // 0-59
  ampm: 'AM' | 'PM';
}

interface TaskbarProps {
  apps: AppCatalogItem[];
  windows: WindowState[];
  activeWindowId: string | null;
  startOpen: boolean;
  wifiConnected: boolean;
  volume: number;
  screenBrightness: number;
  customTime: CustomClockTime | null;
  onToggleStart: () => void;
  onAppClick: (appId: AppId) => void;
  onToggleWifi: () => void;
  onChangeVolume: (val: number) => void;
  onChangeBrightness: (val: number) => void;
  onChangeCustomTime: (time: CustomClockTime | null) => void;
  onShowDesktop: () => void;
}

export const Taskbar: React.FC<TaskbarProps> = ({
  apps,
  windows,
  activeWindowId,
  startOpen,
  wifiConnected,
  volume,
  screenBrightness,
  customTime,
  onToggleStart,
  onAppClick,
  onToggleWifi,
  onChangeVolume,
  onChangeBrightness,
  onChangeCustomTime,
  onShowDesktop,
}) => {
  const [now, setNow] = useState(() => new Date());
  const [quickOpen, setQuickOpen] = useState(false);
  const [clockOpen, setClockOpen] = useState(false);
  const [trayOpen, setTrayOpen] = useState(false);
  const [trayStatus, setTrayStatus] = useState<string | null>(null);
  const quickRef = useRef<HTMLDivElement | null>(null);
  const clockRef = useRef<HTMLDivElement | null>(null);
  const trayRef = useRef<HTMLDivElement | null>(null);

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
      if (clockOpen && clockRef.current && !clockRef.current.contains(target)) {
        setClockOpen(false);
      }
      if (trayOpen && trayRef.current && !trayRef.current.contains(target)) {
        setTrayOpen(false);
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [quickOpen, clockOpen, trayOpen]);

  const liveHour24 = now.getHours();
  const liveHour12 = liveHour24 % 12 === 0 ? 12 : liveHour24 % 12;
  const liveMinute = now.getMinutes();
  const liveAmpm: 'AM' | 'PM' = liveHour24 >= 12 ? 'PM' : 'AM';

  const activeClock: CustomClockTime = customTime ?? {
    hour: liveHour12,
    minute: liveMinute,
    ampm: liveAmpm,
  };

  const timeStr = `${activeClock.hour}:${String(activeClock.minute).padStart(2, '0')} ${activeClock.ampm}`;
  const dateStr = now.toLocaleDateString([], {
    month: 'numeric',
    day: 'numeric',
    year: 'numeric',
  });

  const isMuted = volume === 0;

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
            setClockOpen(false);
            setTrayOpen(false);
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
            setClockOpen(false);
            setTrayOpen(false);
            onToggleStart();
          }}
          className="hidden sm:flex items-center gap-2 h-8 px-3 mx-0.5 rounded-full bg-white/10 hover:bg-white/15 border border-white/10 text-xs text-slate-200 transition-colors cursor-default"
          title="Search"
        >
          <Search className="w-3.5 h-3.5 text-slate-300" />
          <span className="pr-4 text-slate-300">Search</span>
        </button>

        {/* Pinned (4) + Currently Running App Icons */}
        {apps
          .filter((app) => app.pinned || windows.some((w) => w.appId === app.id))
          .map((app) => {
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
                  setClockOpen(false);
                  setTrayOpen(false);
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
                <div className="scale-75">{app.icon}</div>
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
        {/* Show Hidden Icons (^) */}
        <div className="relative" ref={trayRef}>
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              setQuickOpen(false);
              setClockOpen(false);
              setTrayOpen((v) => !v);
            }}
            className={`hidden sm:flex p-1.5 rounded transition-colors cursor-default ${
              trayOpen ? 'bg-white/15 text-white' : 'hover:bg-white/10 text-slate-300'
            }`}
            title="Show hidden icons"
          >
            <ChevronUp className={`w-3.5 h-3.5 transition-transform ${trayOpen ? 'rotate-180' : ''}`} />
          </button>

          {trayOpen && (
            <div className="absolute bottom-12 right-0 w-44 rounded-lg bg-[#242424]/95 backdrop-blur-2xl border border-white/15 shadow-2xl p-2 animate-window-open space-y-2">
              <div className="grid grid-cols-2 gap-1.5">
                {[
                  {
                    label: 'Security',
                    msg: 'Windows Security: No threats found.',
                    icon: <ShieldCheck className="w-4 h-4 text-emerald-400" />,
                  },
                  {
                    label: 'OneDrive',
                    msg: 'OneDrive: Files up to date.',
                    icon: <Cloud className="w-4 h-4 text-sky-400" />,
                  },
                  {
                    label: 'Bluetooth',
                    msg: 'Bluetooth: On (No devices paired)',
                    icon: <Bluetooth className="w-4 h-4 text-blue-400" />,
                  },
                  {
                    label: 'Devices',
                    msg: 'No removable drives connected.',
                    icon: <HardDrive className="w-4 h-4 text-slate-300" />,
                  },
                ].map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      setTrayStatus(item.msg);
                    }}
                    className="p-2 rounded-md hover:bg-white/10 flex flex-col items-center gap-1 cursor-default"
                  >
                    {item.icon}
                    <span className="text-[10px] text-slate-300">{item.label}</span>
                  </button>
                ))}
              </div>
              {trayStatus && (
                <div className="px-2 py-1.5 rounded bg-white/5 text-[10px] text-slate-300 leading-snug border border-white/10">
                  {trayStatus}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Quick Settings Pill */}
        <div className="relative" ref={quickRef}>
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              setClockOpen(false);
              setTrayOpen(false);
              setQuickOpen((v) => !v);
            }}
            className={`flex items-center gap-2 px-2 py-1.5 rounded-md transition-colors cursor-default ${
              quickOpen ? 'bg-white/15' : 'hover:bg-white/10'
            }`}
            title="Quick Settings"
          >
            {wifiConnected ? (
              <Wifi className="w-3.5 h-3.5 text-slate-200" />
            ) : (
              <WifiOff className="w-3.5 h-3.5 text-rose-400" />
            )}
            {isMuted ? (
              <VolumeX className="w-3.5 h-3.5 text-rose-400" />
            ) : (
              <Volume2 className="w-3.5 h-3.5 text-slate-200" />
            )}
            <BatteryCharging className="w-4 h-4 text-slate-200" />
          </button>

          {quickOpen && (
            <div className="absolute bottom-12 right-0 w-76 rounded-xl bg-[#242424]/95 backdrop-blur-2xl border border-white/15 shadow-2xl p-4 space-y-4 text-xs text-slate-100 animate-window-open">
              {/* Wi-Fi Card */}
              <div className="flex items-center justify-between p-3 rounded-lg bg-white/5 border border-white/10">
                <div className="flex items-center gap-2.5">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      wifiConnected ? 'bg-[#0078d4] text-white' : 'bg-white/10 text-slate-400'
                    }`}
                  >
                    {wifiConnected ? (
                      <Wifi className="w-4 h-4" />
                    ) : (
                      <WifiOff className="w-4 h-4" />
                    )}
                  </div>
                  <div>
                    <div className="font-medium text-white">Home_WiFi</div>
                    <div className="text-[11px] text-slate-400">
                      {wifiConnected ? 'Connected, secured' : 'Disconnected'}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    onToggleWifi();
                  }}
                  className={`px-3 py-1.5 rounded-md text-[11px] font-medium transition-colors cursor-default ${
                    wifiConnected
                      ? 'bg-white/10 hover:bg-white/15 text-slate-200'
                      : 'bg-[#0078d4] hover:bg-[#106ebe] text-white'
                  }`}
                >
                  {wifiConnected ? 'Disconnect' : 'Connect'}
                </button>
              </div>

              {/* Volume Slider */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px] text-slate-300">
                  <button
                    type="button"
                    onClick={() => onChangeVolume(isMuted ? 80 : 0)}
                    className="flex items-center gap-1.5 hover:text-white cursor-default"
                    title="Mute / Unmute"
                  >
                    {isMuted ? (
                      <VolumeX className="w-3.5 h-3.5 text-rose-400" />
                    ) : (
                      <Volume2 className="w-3.5 h-3.5 text-sky-400" />
                    )}
                    <span>Volume</span>
                  </button>
                  <span className="font-mono text-white">{volume}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={volume}
                  onChange={(e) => onChangeVolume(Number(e.target.value))}
                  className="w-full accent-[#60cdff] cursor-pointer"
                />
              </div>

              {/* Brightness Slider */}
              <div className="space-y-1.5">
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
        {/* Date & Editable Clock */}
        <div className="relative" ref={clockRef}>
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              setQuickOpen(false);
              setTrayOpen(false);
              setClockOpen((v) => !v);
            }}
            className={`flex items-center gap-2 px-2.5 py-1 rounded-md transition-colors cursor-default ${
              clockOpen ? 'bg-white/15' : 'hover:bg-white/10'
            }`}
            title="Date and time"
          >
            <div className="text-right leading-tight">
              <div className="text-[11px] text-white">{timeStr}</div>
              <div className="text-[11px] text-white">{dateStr}</div>
            </div>
          </button>

          {clockOpen && (
            <div className="absolute bottom-12 right-2 w-72 rounded-xl bg-[#242424]/95 backdrop-blur-2xl border border-white/15 shadow-2xl p-4 text-xs text-slate-100 animate-window-open space-y-3.5">
              <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
                <div className="flex items-center gap-2 font-semibold text-white">
                  <Clock className="w-3.5 h-3.5 text-sky-400" />
                  <span>Date &amp; Time</span>
                </div>
                <span className="text-[11px] text-slate-400">{dateStr}</span>
              </div>

              <div className="text-center py-2 rounded-lg bg-black/35 border border-white/10 font-mono text-2xl font-bold text-white tracking-wide">
                {timeStr}
              </div>

              <div className="space-y-2">
                <div className="text-[11px] text-slate-400 font-medium">Set System Time</div>
                <div className="grid grid-cols-3 gap-2">
                  <select
                    value={activeClock.hour}
                    onChange={(e) => {
                      sound.playClick();
                      onChangeCustomTime({
                        ...activeClock,
                        hour: Number(e.target.value),
                      });
                    }}
                    className="px-2 py-1.5 rounded bg-[#161616] border border-white/15 text-xs text-white focus:outline-none focus:border-sky-400"
                  >
                    {Array.from({ length: 12 }, (_, i) => i + 1).map((h) => (
                      <option key={h} value={h}>
                        {h}
                      </option>
                    ))}
                  </select>

                  <select
                    value={activeClock.minute}
                    onChange={(e) => {
                      sound.playClick();
                      onChangeCustomTime({
                        ...activeClock,
                        minute: Number(e.target.value),
                      });
                    }}
                    className="px-2 py-1.5 rounded bg-[#161616] border border-white/15 text-xs text-white focus:outline-none focus:border-sky-400"
                  >
                    {Array.from({ length: 60 }, (_, m) => m).map((m) => (
                      <option key={m} value={m}>
                        {String(m).padStart(2, '0')}
                      </option>
                    ))}
                  </select>

                  <select
                    value={activeClock.ampm}
                    onChange={(e) => {
                      sound.playClick();
                      onChangeCustomTime({
                        ...activeClock,
                        ampm: e.target.value as 'AM' | 'PM',
                      });
                    }}
                    className="px-2 py-1.5 rounded bg-[#161616] border border-white/15 text-xs text-white focus:outline-none focus:border-sky-400"
                  >
                    <option value="AM">AM</option>
                    <option value="PM">PM</option>
                  </select>
                </div>
              </div>

              {customTime && (
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    onChangeCustomTime(null);
                  }}
                  className="w-full py-1.5 rounded-md bg-white/10 hover:bg-white/15 text-[11px] text-slate-200 cursor-pointer"
                >
                  Sync to Automatic Time
                </button>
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
