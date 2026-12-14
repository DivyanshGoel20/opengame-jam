import { useCallback, useState } from 'react';
import {
  FolderOpen,
  Globe,
  Image as ImageIcon,
  MessageSquare,
  Music,
  NotebookPen,
  Radio,
  Terminal,
  X,
} from 'lucide-react';
import type { AppId, NotificationToast, WindowState } from './types/os';
import { LockScreen } from './components/os/LockScreen';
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
    subtitle: 'Documents, Downloads & Vaults',
    icon: <FolderOpen className="w-5 h-5 text-amber-400" />,
  },
  {
    id: 'photos',
    name: 'Photos',
    subtitle: 'Camera Roll & Image Forensics',
    icon: <ImageIcon className="w-5 h-5 text-sky-400" />,
  },
  {
    id: 'messages',
    name: 'PulseChat',
    subtitle: 'Direct Messages',
    icon: <MessageSquare className="w-5 h-5 text-indigo-400" />,
  },
  {
    id: 'notes',
    name: 'Notes',
    subtitle: 'Personal Notes & Scratchpad',
    icon: <NotebookPen className="w-5 h-5 text-amber-300" />,
  },
  {
    id: 'music',
    name: 'SoundWave',
    subtitle: 'Saved Audio & Lyrics',
    icon: <Music className="w-5 h-5 text-emerald-400" />,
  },
  {
    id: 'browser',
    name: 'NetSurf',
    subtitle: 'Cached Pages & Maps',
    icon: <Globe className="w-5 h-5 text-cyan-400" />,
  },
  {
    id: 'terminal',
    name: 'Terminal',
    subtitle: 'Forensics Command Line',
    icon: <Terminal className="w-5 h-5 text-slate-200" />,
  },
  {
    id: 'dispatch',
    name: 'Dispatch',
    subtitle: 'Submit Case Findings',
    icon: <Radio className="w-5 h-5 text-rose-400" />,
  },
];

const DEFAULT_SIZE: Record<AppId, { w: number; h: number }> = {
  explorer: { w: 760, h: 480 },
  photos: { w: 820, h: 500 },
  messages: { w: 740, h: 490 },
  notes: { w: 700, h: 460 },
  music: { w: 720, h: 470 },
  browser: { w: 820, h: 520 },
  terminal: { w: 660, h: 420 },
  dispatch: { w: 600, h: 520 },
};

export function App() {
  const [isLocked, setIsLocked] = useState(true);
  const [windows, setWindows] = useState<WindowState[]>([]);
  const [activeWindowId, setActiveWindowId] = useState<string | null>(null);
  const [topZ, setTopZ] = useState(10);
  const [startOpen, setStartOpen] = useState(false);
  const [selectedIcon, setSelectedIcon] = useState<AppId | null>(null);
  const [muted, setMuted] = useState(false);
  const [toasts, setToasts] = useState<NotificationToast[]>([]);
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number } | null>(null);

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
        x: Math.max(24, Math.min(window.innerWidth - size.w - 24, 110 + offset)),
        y: Math.max(20, Math.min(window.innerHeight - size.h - 70, 50 + offset)),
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

  const handleUnlock = () => {
    setIsLocked(false);
    window.setTimeout(() => {
      pushToast(
        'messages',
        'PulseChat • @jvance_ops',
        '"Maya? Why did you leave your laptop online?"'
      );
    }, 900);
  };

  const renderAppContent = (win: WindowState) => {
    switch (win.appId) {
      case 'explorer':
        return (
          <FileExplorerApp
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

  if (isLocked) {
    return <LockScreen onUnlock={handleUnlock} />;
  }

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
      className="relative w-full h-full overflow-hidden bg-slate-950"
    >
      {/* Desktop Wallpaper */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 18% 20%, rgba(14, 165, 233, 0.24), transparent 42%), radial-gradient(circle at 82% 78%, rgba(139, 92, 246, 0.22), transparent 45%), radial-gradient(circle at 50% 45%, #0f172a 0%, #020617 100%)',
        }}
      />

      {/* Desktop Icons Grid */}
      <div className="relative z-10 p-4 grid grid-flow-col grid-rows-6 gap-2 w-fit">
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
              className={`w-22 py-2.5 px-1.5 rounded-lg flex flex-col items-center gap-1.5 transition-colors cursor-pointer ${
                isSelected
                  ? 'bg-sky-500/25 border border-sky-400/40'
                  : 'hover:bg-white/10 border border-transparent'
              }`}
            >
              <div className="w-10 h-10 rounded-xl bg-slate-900/75 border border-white/15 shadow-lg flex items-center justify-center">
                {app.icon}
              </div>
              <span className="text-[11px] text-white font-medium text-center leading-tight drop-shadow">
                {app.name}
              </span>
            </button>
          );
        })}
      </div>

      {/* Subtle hint pill on desktop */}
      <div className="fixed top-4 right-4 z-10 hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900/65 backdrop-blur-md border border-white/10 text-[11px] text-slate-300 pointer-events-none">
        <span>Double-click icons or use the Taskbar to investigate</span>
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

      {/* Toast Notifications */}
      <div className="fixed bottom-16 right-4 z-[9997] space-y-2 w-80 max-w-[90vw]">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            onClick={(e) => {
              e.stopPropagation();
              openApp(toast.appId);
              setToasts((prev) => prev.filter((t) => t.id !== toast.id));
            }}
            className="p-3.5 rounded-xl bg-slate-900/95 backdrop-blur-xl border border-white/15 shadow-2xl cursor-pointer hover:border-sky-400/50 transition-colors animate-toast-in"
          >
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-semibold text-sky-300">{toast.title}</span>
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
            <p className="text-xs text-slate-200 leading-snug">{toast.message}</p>
          </div>
        ))}
      </div>

      {/* Right-click Context Menu */}
      {contextMenu && (
        <div
          style={{ top: contextMenu.y, left: contextMenu.x }}
          onClick={(e) => e.stopPropagation()}
          className="fixed z-[9998] w-44 rounded-xl bg-slate-900/95 backdrop-blur-xl border border-white/15 shadow-2xl py-1.5 text-xs text-slate-200"
        >
          <button
            type="button"
            onClick={() => {
              openApp('explorer');
              setContextMenu(null);
            }}
            className="w-full text-left px-3.5 py-2 hover:bg-white/10 cursor-pointer"
          >
            Open File Explorer
          </button>
          <button
            type="button"
            onClick={() => {
              openApp('terminal');
              setContextMenu(null);
            }}
            className="w-full text-left px-3.5 py-2 hover:bg-white/10 cursor-pointer"
          >
            Open Terminal
          </button>
          <div className="my-1 border-t border-white/10" />
          <button
            type="button"
            onClick={() => {
              setIsLocked(true);
              setContextMenu(null);
            }}
            className="w-full text-left px-3.5 py-2 hover:bg-white/10 text-rose-300 cursor-pointer"
          >
            Lock Laptop
          </button>
        </div>
      )}

      {/* Start Menu */}
      <StartMenu
        isOpen={startOpen}
        apps={APP_CATALOG}
        onOpenApp={(id) => openApp(id)}
        onLock={() => {
          setStartOpen(false);
          setIsLocked(true);
        }}
        onClose={() => setStartOpen(false)}
      />

      {/* Taskbar */}
      <Taskbar
        apps={APP_CATALOG}
        windows={windows}
        activeWindowId={activeWindowId}
        startOpen={startOpen}
        muted={muted}
        unreadNotifications={toasts.length}
        onToggleStart={() => setStartOpen((v) => !v)}
        onAppClick={handleTaskbarAppClick}
        onToggleMute={() => {
          const next = !muted;
          setMuted(next);
          sound.setMuted(next);
        }}
        onTriggerDemoAlert={() =>
          pushToast('dispatch', 'Case Reminder', 'Submit Suspect, Location & Evidence in Dispatch.')
        }
      />
    </div>
  );
}

export default App;
