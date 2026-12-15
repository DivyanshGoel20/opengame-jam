import { useCallback, useEffect, useState } from 'react';
import {
  FolderOpen,
  Globe,
  Image as ImageIcon,
  MessageSquare,
  Music,
  NotebookPen,
  Radio,
  RefreshCw,
  Terminal,
  Trash2,
  X,
} from 'lucide-react';
import type { AppId, NotificationToast, WindowState } from './types/os';
import { StartMenu, type AppCatalogItem } from './components/os/StartMenu';
import { Taskbar } from './components/os/Taskbar';
import { WindowFrame } from './components/os/WindowFrame';
import { FileExplorerApp } from './components/apps/FileExplorerApp';
import { PhotosApp } from './components/apps/PhotosApp';
import { MessagesApp } from './components/apps/MessagesApp';
import { NotesApp } from './components/apps/NotesApp';
import { MusicApp } from './components/apps/MusicApp';
import { BrowserApp } from './components/apps/BrowserApp';
import { TerminalApp } from './components/apps/TerminalApp';
import { DispatchApp } from './components/apps/DispatchApp';
import { sound } from './utils/sound';

const APP_CATALOG: AppCatalogItem[] = [
  {
    id: 'explorer',
    name: 'File Explorer',
    subtitle: 'Files and folders',
    icon: <FolderOpen className="w-6 h-6 text-amber-400" />,
  },
  {
    id: 'browser',
    name: 'Microsoft Edge',
    subtitle: 'Web browser',
    icon: <Globe className="w-6 h-6 text-sky-400" />,
  },
  {
    id: 'photos',
    name: 'Photos',
    subtitle: 'View and edit photos',
    icon: <ImageIcon className="w-6 h-6 text-cyan-300" />,
  },
  {
    id: 'notes',
    name: 'Notepad',
    subtitle: 'Text editor',
    icon: <NotebookPen className="w-6 h-6 text-sky-300" />,
  },
  {
    id: 'messages',
    name: 'Messages',
    subtitle: 'Chat and messaging',
    icon: <MessageSquare className="w-6 h-6 text-indigo-400" />,
  },
  {
    id: 'music',
    name: 'Media Player',
    subtitle: 'Audio and playlists',
    icon: <Music className="w-6 h-6 text-emerald-400" />,
  },
  {
    id: 'terminal',
    name: 'Terminal',
    subtitle: 'Windows PowerShell',
    icon: <Terminal className="w-6 h-6 text-slate-200" />,
  },
  {
    id: 'dispatch',
    name: 'Emergency Portal',
    subtitle: 'Report submission',
    icon: <Radio className="w-6 h-6 text-rose-400" />,
  },
];

const DEFAULT_SIZE: Record<AppId, { w: number; h: number }> = {
  explorer: { w: 780, h: 500 },
  photos: { w: 820, h: 520 },
  messages: { w: 740, h: 500 },
  notes: { w: 700, h: 460 },
  music: { w: 720, h: 470 },
  browser: { w: 840, h: 540 },
  terminal: { w: 680, h: 420 },
  dispatch: { w: 600, h: 520 },
};

export function App() {
  const [windows, setWindows] = useState<WindowState[]>([]);
  const [activeWindowId, setActiveWindowId] = useState<string | null>(null);
  const [topZ, setTopZ] = useState(10);
  const [startOpen, setStartOpen] = useState(false);
  const [selectedIcon, setSelectedIcon] = useState<string | null>(null);
  const [muted, setMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [screenBrightness, setScreenBrightness] = useState(100);
  const [toasts, setToasts] = useState<NotificationToast[]>([]);
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const toggleFullscreen = useCallback(async () => {
    sound.playClick();
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore if browser/iframe blocks fullscreen
    }
  }, []);

  const pushToast = useCallback((appId: AppId, title: string, message: string) => {
    sound.playNotification();
    const id = `toast-${Date.now()}-${Math.random()}`;
    setToasts((prev) => [
      ...prev,
      { id, appId, title, message, timestamp: 'Now' },
    ]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 6500);
  }, []);

  const openApp = useCallback(
    (appId: AppId, payload?: Record<string, unknown>) => {
      const existing = windows.find((w) => w.appId === appId);
      const nextZ = topZ + 1;
      setTopZ(nextZ);

      if (existing) {
        setWindows((prev) =>
          prev.map((w) =>
            w.id === existing.id
              ? { ...w, isMinimized: false, zIndex: nextZ, payload: payload ?? w.payload }
              : w
          )
        );
        setActiveWindowId(existing.id);
        return;
      }

      sound.playWindowOpen();
      const catalog = APP_CATALOG.find((a) => a.id === appId)!;
      const size = DEFAULT_SIZE[appId];
      const offset = (windows.length % 6) * 26;
      const id = `win-${appId}-${Date.now()}`;

      const newWin: WindowState = {
        id,
        appId,
        title: catalog.name,
        x: Math.max(24, Math.min(window.innerWidth - size.w - 24, 120 + offset)),
        y: Math.max(20, Math.min(window.innerHeight - size.h - 70, 48 + offset)),
        width: Math.min(size.w, window.innerWidth - 32),
        height: Math.min(size.h, window.innerHeight - 80),
        isMinimized: false,
        isMaximized: false,
        zIndex: nextZ,
        payload,
      };

      setWindows((prev) => [...prev, newWin]);
      setActiveWindowId(id);
    },
    [topZ, windows]
  );

  const handleTaskbarAppClick = (appId: AppId) => {
    const existing = windows.find((w) => w.appId === appId);
    if (!existing) {
      openApp(appId);
      return;
    }
    if (existing.id === activeWindowId && !existing.isMinimized) {
      setWindows((prev) =>
        prev.map((w) => (w.id === existing.id ? { ...w, isMinimized: true } : w))
      );
      return;
    }
    const nextZ = topZ + 1;
    setTopZ(nextZ);
    setWindows((prev) =>
      prev.map((w) =>
        w.id === existing.id ? { ...w, isMinimized: false, zIndex: nextZ } : w
      )
    );
    setActiveWindowId(existing.id);
  };

  const focusWindow = (id: string) => {
    if (activeWindowId === id) return;
    const nextZ = topZ + 1;
    setTopZ(nextZ);
    setWindows((prev) =>
      prev.map((w) => (w.id === id ? { ...w, zIndex: nextZ } : w))
    );
    setActiveWindowId(id);
  };

  const renderAppContent = (win: WindowState) => {
    switch (win.appId) {
      case 'explorer':
        return (
          <FileExplorerApp
            initialFolderId={win.payload?.folderId as string | undefined}
            onOpenPhoto={(photoId) => openApp('photos', { photoId })}
          />
        );
      case 'photos':
        return (
          <PhotosApp
            initialPhotoId={win.payload?.photoId as string | undefined}
          />
        );
      case 'messages':
        return <MessagesApp />;
      case 'notes':
        return <NotesApp />;
      case 'music':
        return <MusicApp />;
      case 'browser':
        return <BrowserApp />;
      case 'terminal':
        return <TerminalApp />;
      case 'dispatch':
        return <DispatchApp />;
    }
  };

  const gammaExponent = 1 + ((100 - screenBrightness) / 90) * 26;
  const gammaAmplitude = 0.45 + (screenBrightness / 100) * 0.55;

  return (
    <div
      onClick={() => {
        setStartOpen(false);
        setSelectedIcon(null);
        setContextMenu(null);
      }}
      onContextMenu={(e) => {
        e.preventDefault();
        setContextMenu({ x: e.clientX, y: e.clientY });
      }}
      style={{ filter: screenBrightness < 100 ? 'url(#laptop-gamma)' : 'none' }}
      className="relative w-full h-full overflow-hidden bg-[#001433]"
    >
      {/* Real optical gamma/brightness curve for the in-game display */}
      <svg className="absolute w-0 h-0 pointer-events-none" aria-hidden="true">
        <defs>
          <filter id="laptop-gamma" colorInterpolationFilters="sRGB">
            <feComponentTransfer>
              <feFuncR type="gamma" amplitude={gammaAmplitude} exponent={gammaExponent} offset={0} />
              <feFuncG type="gamma" amplitude={gammaAmplitude} exponent={gammaExponent} offset={0} />
              <feFuncB type="gamma" amplitude={gammaAmplitude} exponent={gammaExponent} offset={0} />
            </feComponentTransfer>
          </filter>
        </defs>
      </svg>
      {/* Windows 11 Bloom Wallpaper */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 55% 48%, #0c4a9c 0%, #06285c 42%, #020c1f 100%)',
        }}
      />
      <svg
        viewBox="0 0 1920 1080"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 w-full h-full pointer-events-none opacity-90"
      >
        <defs>
          <radialGradient id="bloom1" cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor="#60cdff" stopOpacity="0.85" />
            <stop offset="55%" stopColor="#0078d4" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#001e4e" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="bloom2" cx="45%" cy="40%" r="55%">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.7" />
            <stop offset="60%" stopColor="#1d4ed8" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#020617" stopOpacity="0" />
          </radialGradient>
        </defs>
        <path
          d="M960,540 C1150,240 1480,280 1420,560 C1360,840 1040,860 960,540 Z"
          fill="url(#bloom1)"
        />
        <path
          d="M960,540 C780,220 460,290 520,570 C580,850 880,860 960,540 Z"
          fill="url(#bloom2)"
        />
        <path
          d="M960,540 C1220,380 1380,680 1160,840 C940,1000 720,760 960,540 Z"
          fill="url(#bloom1)"
          opacity="0.65"
        />
      </svg>

      {/* Windows Desktop Icons Grid */}
      <div className="relative z-10 p-2.5 grid grid-flow-col grid-rows-7 gap-1 w-fit">
        {/* Recycle Bin (standard Windows desktop icon) */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            sound.playClick();
            setSelectedIcon('recycle');
            setStartOpen(false);
          }}
          onDoubleClick={(e) => {
            e.stopPropagation();
            openApp('explorer', { folderId: 'recycle' });
          }}
          className={`w-[78px] py-2 px-1 rounded-[4px] flex flex-col items-center gap-1 transition-colors cursor-default border ${
            selectedIcon === 'recycle'
              ? 'bg-white/20 border-white/30'
              : 'hover:bg-white/10 border-transparent'
          }`}
        >
          <Trash2 className="w-8 h-8 text-slate-200 drop-shadow-[0_2px_4px_rgba(0,0,0,0.7)]" />
          <span className="text-[11px] text-white text-center leading-tight drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)]">
            Recycle Bin
          </span>
        </button>

        {APP_CATALOG.map((app) => {
          const isSelected = selectedIcon === app.id;
          return (
            <button
              key={app.id}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                sound.playClick();
                setSelectedIcon(app.id);
                setStartOpen(false);
              }}
              onDoubleClick={(e) => {
                e.stopPropagation();
                openApp(app.id);
              }}
              className={`w-[78px] py-2 px-1 rounded-[4px] flex flex-col items-center gap-1 transition-colors cursor-default border ${
                isSelected
                  ? 'bg-white/20 border-white/30'
                  : 'hover:bg-white/10 border-transparent'
              }`}
            >
              <div className="drop-shadow-[0_2px_6px_rgba(0,0,0,0.65)]">{app.icon}</div>
              <span className="text-[11px] text-white text-center leading-tight drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)]">
                {app.name}
              </span>
            </button>
          );
        })}
      </div>

      {/* Windows */}
      {windows.map((win) => {
        const catalog = APP_CATALOG.find((a) => a.id === win.appId)!;
        return (
          <WindowFrame
            key={win.id}
            win={win}
            isActive={activeWindowId === win.id}
            icon={catalog.icon}
            onFocus={() => focusWindow(win.id)}
            onClose={() => {
              setWindows((prev) => prev.filter((w) => w.id !== win.id));
              if (activeWindowId === win.id) setActiveWindowId(null);
            }}
            onMinimize={() =>
              setWindows((prev) =>
                prev.map((w) => (w.id === win.id ? { ...w, isMinimized: true } : w))
              )
            }
            onMaximizeToggle={() =>
              setWindows((prev) =>
                prev.map((w) =>
                  w.id === win.id ? { ...w, isMaximized: !w.isMaximized } : w
                )
              )
            }
            onMove={(x, y) =>
              setWindows((prev) =>
                prev.map((w) => (w.id === win.id ? { ...w, x, y } : w))
              )
            }
            onResize={(width, height) =>
              setWindows((prev) =>
                prev.map((w) => (w.id === win.id ? { ...w, width, height } : w))
              )
            }
          >
            {renderAppContent(win)}
          </WindowFrame>
        );
      })}

      {/* Windows 11 Toast Notifications */}
      <div className="fixed bottom-16 right-3 z-[9997] space-y-2 w-80 max-w-[90vw]">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            onClick={(e) => {
              e.stopPropagation();
              openApp(toast.appId);
              setToasts((prev) => prev.filter((t) => t.id !== toast.id));
            }}
            className="p-3.5 rounded-lg bg-[#202020]/95 backdrop-blur-xl border border-white/10 shadow-2xl cursor-pointer hover:border-white/25 transition-colors animate-toast-in"
          >
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-semibold text-white">{toast.title}</span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setToasts((prev) => prev.filter((t) => t.id !== toast.id));
                }}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <p className="text-xs text-slate-300 leading-snug">{toast.message}</p>
          </div>
        ))}
      </div>

      {/* Windows 11 Desktop Context Menu */}
      {contextMenu && (
        <div
          style={{ top: contextMenu.y, left: contextMenu.x }}
          onClick={(e) => e.stopPropagation()}
          className="fixed z-[9998] w-52 rounded-lg bg-[#242424]/95 backdrop-blur-2xl border border-white/15 shadow-2xl py-1 text-xs text-slate-100"
        >
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              setContextMenu(null);
            }}
            className="w-full text-left px-3 py-1.5 hover:bg-white/10 flex items-center gap-2.5"
          >
            <RefreshCw className="w-3.5 h-3.5 text-slate-300" />
            Refresh
          </button>
          <button
            type="button"
            onClick={() => {
              openApp('explorer');
              setContextMenu(null);
            }}
            className="w-full text-left px-3 py-1.5 hover:bg-white/10 flex items-center gap-2.5"
          >
            <FolderOpen className="w-3.5 h-3.5 text-amber-400" />
            Open File Explorer
          </button>
          <div className="my-1 border-t border-white/10" />
          <button
            type="button"
            onClick={() => {
              openApp('terminal');
              setContextMenu(null);
            }}
            className="w-full text-left px-3 py-1.5 hover:bg-white/10 flex items-center gap-2.5"
          >
            <Terminal className="w-3.5 h-3.5 text-slate-300" />
            Open in Terminal
          </button>
        </div>
      )}

      {/* Start Menu */}
      <StartMenu
        isOpen={startOpen}
        apps={APP_CATALOG}
        onOpenApp={(id) => openApp(id)}
        onClose={() => setStartOpen(false)}
      />

      {/* Windows 11 Taskbar */}
      <Taskbar
        apps={APP_CATALOG}
        windows={windows}
        activeWindowId={activeWindowId}
        startOpen={startOpen}
        muted={muted}
        isFullscreen={isFullscreen}
        screenBrightness={screenBrightness}
        unreadNotifications={toasts.length}
        onToggleStart={() => setStartOpen((v) => !v)}
        onAppClick={handleTaskbarAppClick}
        onToggleMute={() => {
          const next = !muted;
          setMuted(next);
          sound.setMuted(next);
        }}
        onToggleFullscreen={toggleFullscreen}
        onChangeBrightness={setScreenBrightness}
        onShowDesktop={() => {
          setWindows((prev) => prev.map((w) => ({ ...w, isMinimized: true })));
          setActiveWindowId(null);
        }}
        onOpenMessages={() => pushToast('messages', 'Messages', 'New unread message from @jvance_ops')}
      />
    </div>
  );
}

export default App;
