import { useCallback, useEffect, useState } from 'react';
import {
  Bomb,
  BookHeart,
  Calculator,
  FileText,
  Folder,
  FolderOpen,
  Globe,
  Image as ImageIcon,
  MessageSquare,
  NotebookPen,
  Paintbrush,
  RefreshCw,
  Spade,
  Trash2,
  X,
} from 'lucide-react';
import type { AppId, FileNode, NotificationToast, WindowState } from './types/os';
import { INITIAL_FILES } from './data/caseData';
import { StartMenu, type AppCatalogItem } from './components/os/StartMenu';
import { Taskbar } from './components/os/Taskbar';
import { WindowFrame } from './components/os/WindowFrame';
import { DesktopPhysicsItems } from './components/os/DesktopPhysicsItems';
import { HomeScreen, type SaveSlotMeta } from './components/os/HomeScreen';
import { FileExplorerApp } from './components/apps/FileExplorerApp';
import { PhotosApp } from './components/apps/PhotosApp';
import { MessagesApp } from './components/apps/MessagesApp';
import { NotesApp } from './components/apps/NotesApp';
import { BrowserApp } from './components/apps/BrowserApp';
import { SnakeApp } from './components/apps/SnakeApp';
import { PdfViewerApp } from './components/apps/PdfViewerApp';
import { CalculatorApp } from './components/apps/CalculatorApp';
import { PaintApp } from './components/apps/PaintApp';
import { DiaryApp } from './components/apps/DiaryApp';
import { MinesweeperApp } from './components/apps/MinesweeperApp';
import { CardGameApp } from './components/apps/CardGameApp';
import { sound } from './utils/sound';

const GAME_TITLE = 'UNSENT';
const ACTIVE_SLOT_KEY = 'desktop_mystery_active_slot_v1';
const slotKey = (id: number) => `desktop_mystery_slot_${id}_v1`;

interface SavedSlotData {
  slotId: number;
  updatedAt: string;
  playTimeSec: number;
  windows: WindowState[];
  activeWindowId: string | null;
  topZ: number;
  screenBrightness: number;
  volume?: number;
  wifiConnected?: boolean;
}

function readSlotData(slotId: number): SavedSlotData | null {
  try {
    const raw = localStorage.getItem(slotKey(slotId));
    return raw ? (JSON.parse(raw) as SavedSlotData) : null;
  } catch {
    return null;
  }
}

function getAllSlotsMeta(): SaveSlotMeta[] {
  return [1, 2, 3].map((id) => {
    const data = readSlotData(id);
    if (!data) {
      return {
        slotId: id,
        occupied: false,
        updatedAt: '',
        playTimeSec: 0,
        openAppsCount: 0,
      };
    }
    return {
      slotId: id,
      occupied: true,
      updatedAt: data.updatedAt,
      playTimeSec: data.playTimeSec || 0,
      openAppsCount: data.windows?.length || 0,
    };
  });
}

const APP_CATALOG: AppCatalogItem[] = [
  {
    id: 'explorer',
    name: 'File Explorer',
    subtitle: 'Files and folders',
    icon: <FolderOpen className="w-6 h-6 text-amber-400" />,
  },
  {
    id: 'browser',
    name: 'Browser',
    subtitle: 'Web browser',
    icon: <Globe className="w-6 h-6 text-sky-400" />,
  },
  {
    id: 'photos',
    name: 'Photos',
    subtitle: 'View photos',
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
    id: 'diary',
    name: 'Personal Diary',
    subtitle: 'Private journal',
    icon: <BookHeart className="w-6 h-6 text-rose-400" />,
  },
  {
    id: 'calculator',
    name: 'Calculator',
    subtitle: 'Standard calculator',
    icon: <Calculator className="w-6 h-6 text-sky-300" />,
  },
  {
    id: 'paint',
    name: 'Paint',
    subtitle: 'Drawing & canvas',
    icon: <Paintbrush className="w-6 h-6 text-amber-300" />,
  },
  {
    id: 'minesweeper',
    name: 'Minesweeper',
    subtitle: 'Classic puzzle game',
    icon: <Bomb className="w-6 h-6 text-rose-400" />,
  },
  {
    id: 'cards',
    name: 'Card Match',
    subtitle: 'Classic card game',
    icon: <Spade className="w-6 h-6 text-emerald-400" />,
  },
  {
    id: 'snake',
    name: 'Snake',
    subtitle: 'Classic Snake game',
    icon: (
      <svg viewBox="0 0 32 32" className="w-6 h-6">
        <rect x="2" y="2" width="28" height="28" rx="7" fill="#166534" />
        <path
          d="M8 22 C8 16, 16 16, 16 11 C16 7, 22 7, 23 11"
          fill="none"
          stroke="#4ade80"
          strokeWidth="4.5"
          strokeLinecap="round"
        />
        <circle cx="23.5" cy="11.5" r="3.2" fill="#22c55e" />
        <circle cx="24.5" cy="10.5" r="0.9" fill="#052e16" />
        <circle cx="9" cy="10" r="2.6" fill="#ef4444" />
      </svg>
    ),
  },
];

const DEFAULT_SIZE: Record<string, { w: number; h: number }> = {
  explorer: { w: 780, h: 500 },
  photos: { w: 820, h: 520 },
  messages: { w: 760, h: 520 },
  notes: { w: 680, h: 460 },
  browser: { w: 860, h: 550 },
  snake: { w: 580, h: 560 },
  pdf: { w: 760, h: 580 },
  calculator: { w: 420, h: 520 },
  paint: { w: 820, h: 540 },
  diary: { w: 760, h: 520 },
  minesweeper: { w: 420, h: 460 },
  cards: { w: 480, h: 520 },
};

export function App() {
  const [activeSlotId, setActiveSlotId] = useState<number | null>(() => {
    try {
      const raw = localStorage.getItem(ACTIVE_SLOT_KEY);
      const parsed = raw ? Number(raw) : null;
      return parsed && [1, 2, 3].includes(parsed) ? parsed : null;
    } catch {
      return null;
    }
  });

  const initialSave = activeSlotId ? readSlotData(activeSlotId) : null;

  const [slotsMeta, setSlotsMeta] = useState<SaveSlotMeta[]>(() => getAllSlotsMeta());
  const [windows, setWindows] = useState<WindowState[]>(() => initialSave?.windows || []);
  const [activeWindowId, setActiveWindowId] = useState<string | null>(
    () => initialSave?.activeWindowId || null
  );
  const [topZ, setTopZ] = useState(() => initialSave?.topZ || 10);
  const [playTimeSec, setPlayTimeSec] = useState(() => initialSave?.playTimeSec || 0);
  const [startOpen, setStartOpen] = useState(false);
  const [selectedIcon, setSelectedIcon] = useState<string | null>(null);
  const [volume, setVolume] = useState(() => initialSave?.volume ?? 80);
  const [wifiConnected, setWifiConnected] = useState(
    () => initialSave?.wifiConnected ?? true
  );
  const [screenBrightness, setScreenBrightness] = useState(
    () => initialSave?.screenBrightness ?? 100
  );
  const [notifications, setNotifications] = useState<NotificationToast[]>([]);
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number } | null>(null);
  const [cookieSpawnCount, setCookieSpawnCount] = useState(0);

  useEffect(() => {
    sound.setVolume(volume);
  }, [volume]);

  useEffect(() => {
    if (activeSlotId === null) return;
    const id = window.setInterval(() => {
      setPlayTimeSec((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [activeSlotId]);

  useEffect(() => {
    if (activeSlotId === null) return;
    try {
      const payload: SavedSlotData = {
        slotId: activeSlotId,
        updatedAt: new Date().toISOString(),
        playTimeSec,
        windows,
        activeWindowId,
        topZ,
        screenBrightness,
        volume,
        wifiConnected,
      };
      localStorage.setItem(slotKey(activeSlotId), JSON.stringify(payload));
      localStorage.setItem(ACTIVE_SLOT_KEY, String(activeSlotId));
    } catch {
      // ignore quota errors
    }
  }, [activeSlotId, playTimeSec, windows, activeWindowId, topZ, screenBrightness, volume, wifiConnected]);

  const handleSelectSlot = useCallback((slotId: number) => {
    const existing = readSlotData(slotId);
    setWindows(existing?.windows || []);
    setActiveWindowId(existing?.activeWindowId || null);
    setTopZ(existing?.topZ || 10);
    setPlayTimeSec(existing?.playTimeSec || 0);
    setScreenBrightness(existing?.screenBrightness ?? 100);
    setVolume(existing?.volume ?? 80);
    setWifiConnected(existing?.wifiConnected ?? true);
    setStartOpen(false);
    setSelectedIcon(null);
    setActiveSlotId(slotId);
    try {
      localStorage.setItem(ACTIVE_SLOT_KEY, String(slotId));
    } catch {
      // ignore
    }
  }, []);

  const handleDeleteSlot = useCallback((slotId: number) => {
    try {
      localStorage.removeItem(slotKey(slotId));
    } catch {
      // ignore
    }
    setSlotsMeta(getAllSlotsMeta());
  }, []);

  const handleShutDown = useCallback(() => {
    try {
      localStorage.removeItem(ACTIVE_SLOT_KEY);
    } catch {
      // ignore
    }
    setStartOpen(false);
    setActiveSlotId(null);
    setSlotsMeta(getAllSlotsMeta());
  }, []);

  const openApp = useCallback(
    (appId: AppId, payload?: Record<string, unknown>, customTitle?: string) => {
      const existing =
        appId === 'pdf'
          ? windows.find((w) => w.appId === 'pdf' && w.payload?.fileId === payload?.fileId)
          : appId === 'notes' && payload?.fileId
          ? windows.find((w) => w.appId === 'notes' && w.payload?.fileId === payload?.fileId)
          : windows.find((w) => w.appId === appId && !w.payload?.fileId);

      const nextZ = topZ + 1;
      setTopZ(nextZ);

      if (existing) {
        setWindows((prev) =>
          prev.map((w) =>
            w.id === existing.id
              ? {
                  ...w,
                  isMinimized: false,
                  zIndex: nextZ,
                  payload: payload ?? w.payload,
                  title: customTitle ?? w.title,
                }
              : w
          )
        );
        setActiveWindowId(existing.id);
        return;
      }

      sound.playWindowOpen();
      const catalog = APP_CATALOG.find((a) => a.id === appId);
      const size = DEFAULT_SIZE[appId] || { w: 740, h: 480 };
      const offset = (windows.length % 6) * 26;
      const id = `win-${appId}-${Date.now()}`;

      const newWin: WindowState = {
        id,
        appId,
        title: customTitle || catalog?.name || 'Document',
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

  const openFileNode = useCallback(
    (file: FileNode) => {
      if (file.type === 'folder') {
        openApp('explorer', { folderId: file.id });
      } else if (file.type === 'pdf') {
        openApp('pdf', { fileId: file.id }, file.name);
      } else if (file.type === 'text') {
        openApp('notes', { fileId: file.id }, `${file.name} - Notepad`);
      } else if (file.type === 'image' && file.photoId) {
        openApp('photos', { photoId: file.photoId });
      } else {
        openApp('explorer', { folderId: file.parentId || 'documents' });
      }
    },
    [openApp]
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
            onOpenPdf={(fileId, name) => openApp('pdf', { fileId }, name)}
            onOpenTextFile={(fileId, name) =>
              openApp('notes', { fileId }, `${name} - Notepad`)
            }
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
        return <NotesApp fileId={win.payload?.fileId as string | undefined} />;
      case 'pdf':
        return <PdfViewerApp fileId={win.payload?.fileId as string | undefined} />;
      case 'browser':
        return (
          <BrowserApp
            wifiConnected={wifiConnected}
            onAcceptCookie={() => setCookieSpawnCount((c) => c + 1)}
          />
        );
      case 'snake':
        return <SnakeApp />;
      case 'calculator':
        return <CalculatorApp />;
      case 'paint':
        return <PaintApp />;
      case 'diary':
        return <DiaryApp />;
      case 'minesweeper':
        return <MinesweeperApp />;
      case 'cards':
        return <CardGameApp />;
      default:
        return null;
    }
  };

  const getWindowIcon = (win: WindowState) => {
    if (win.appId === 'pdf') return <FileText className="w-5 h-5 text-rose-400" />;
    const catalog = APP_CATALOG.find((a) => a.id === win.appId);
    return catalog?.icon || <FileText className="w-5 h-5 text-slate-300" />;
  };

  const gammaExponent = 1 + ((100 - screenBrightness) / 90) * 26;
  const gammaAmplitude = 0.45 + (screenBrightness / 100) * 0.55;

  if (activeSlotId === null) {
    return (
      <HomeScreen
        gameTitle={GAME_TITLE}
        slots={slotsMeta}
        onSelectSlot={handleSelectSlot}
        onDeleteSlot={handleDeleteSlot}
      />
    );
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
      <img
        src="./wallpaper.jpg"
        alt=""
        className="absolute inset-0 w-full h-full object-cover pointer-events-none select-none"
      />

      {/* Windows Desktop Icons Grid */}
      <div className="relative z-10 p-2.5 grid grid-flow-col grid-rows-7 gap-1 w-fit">
        {/* Recycle Bin */}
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

        {/* Realistic Student Desktop Files & Folders */}
        {[
          {
            id: 'school-notes',
            name: 'School Notes',
            icon: <Folder className="w-7 h-7 text-amber-400 fill-amber-400/20" />,
            onOpen: () => openApp('explorer', { folderId: 'school-notes' }),
          },
          {
            id: 'dt-bio-pdf',
            name: 'Bio_Lab_Report.pdf',
            icon: <FileText className="w-7 h-7 text-rose-400" />,
            onOpen: () => {
              const f = INITIAL_FILES.find((n) => n.id === 'dt-bio-pdf');
              if (f) openFileNode(f);
            },
          },
          {
            id: 'dt-math-pdf',
            name: 'Math_Practice.pdf',
            icon: <FileText className="w-7 h-7 text-rose-400" />,
            onOpen: () => {
              const f = INITIAL_FILES.find((n) => n.id === 'dt-math-pdf');
              if (f) openFileNode(f);
            },
          },
          {
            id: 'dt-art-poster',
            name: 'Art_Club_Poster.png',
            icon: <ImageIcon className="w-7 h-7 text-pink-300" />,
            onOpen: () => openApp('photos', { photoId: 'photo-4' }),
          },
          {
            id: 'dt-wishlist',
            name: 'Wishlist_2026.txt',
            icon: <FileText className="w-7 h-7 text-slate-200" />,
            onOpen: () => {
              const f = INITIAL_FILES.find((n) => n.id === 'dt-wishlist');
              if (f) openFileNode(f);
            },
          },
          {
            id: 'dt-downloads',
            name: 'Downloads',
            icon: <Folder className="w-7 h-7 text-sky-400 fill-sky-400/20" />,
            onOpen: () => openApp('explorer', { folderId: 'downloads' }),
          },
        ].map((item) => {
          const isSelected = selectedIcon === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                sound.playClick();
                setSelectedIcon(item.id);
                setStartOpen(false);
              }}
              onDoubleClick={(e) => {
                e.stopPropagation();
                item.onOpen();
              }}
              className={`w-[78px] py-2 px-1 rounded-[4px] flex flex-col items-center gap-1 transition-colors cursor-default border ${
                isSelected
                  ? 'bg-white/20 border-white/30'
                  : 'hover:bg-white/10 border-transparent'
              }`}
            >
              <div className="drop-shadow-[0_2px_6px_rgba(0,0,0,0.65)]">{item.icon}</div>
              <span className="text-[11px] text-white text-center leading-tight break-words w-full drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)]">
                {item.name}
              </span>
            </button>
          );
        })}
      </div>

      {/* Windows */}
      {windows.map((win) => (
        <WindowFrame
          key={win.id}
          win={win}
          isActive={activeWindowId === win.id}
          icon={getWindowIcon(win)}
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
      ))}

      {/* Toast Notifications */}
      <div className="fixed bottom-16 right-3 z-[9997] space-y-2 w-80 max-w-[90vw]">
        {notifications.map((toast) => (
          <div
            key={toast.id}
            onClick={(e) => {
              e.stopPropagation();
              openApp(toast.appId);
              setNotifications((prev) => prev.filter((t) => t.id !== toast.id));
            }}
            className="p-3.5 rounded-lg bg-[#202020]/95 backdrop-blur-xl border border-white/10 shadow-2xl cursor-pointer hover:border-white/25 transition-colors animate-toast-in"
          >
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-semibold text-white">{toast.title}</span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setNotifications((prev) => prev.filter((t) => t.id !== toast.id));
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
          className="fixed z-[9998] w-48 rounded-lg bg-[#242424]/95 backdrop-blur-2xl border border-white/15 shadow-2xl py-1 text-xs text-slate-100"
        >
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              setContextMenu(null);
            }}
            className="w-full text-left px-3 py-1.5 hover:bg-white/10 flex items-center gap-2.5 cursor-default"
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
            className="w-full text-left px-3 py-1.5 hover:bg-white/10 flex items-center gap-2.5 cursor-default"
          >
            <FolderOpen className="w-3.5 h-3.5 text-amber-400" />
            Open File Explorer
          </button>
        </div>
      )}

      {/* Start Menu */}
      <StartMenu
        isOpen={startOpen}
        apps={APP_CATALOG}
        onOpenApp={(id) => openApp(id)}
        onOpenFileNode={openFileNode}
        onShutDown={handleShutDown}
        onClose={() => setStartOpen(false)}
      />

      {/* Crow, Cookie & Angry-Birds Red Key Physics */}
      <DesktopPhysicsItems cookieSpawnCount={cookieSpawnCount} />

      {/* Windows 11 Taskbar */}
      <Taskbar
        apps={APP_CATALOG}
        windows={windows}
        activeWindowId={activeWindowId}
        startOpen={startOpen}
        wifiConnected={wifiConnected}
        volume={volume}
        screenBrightness={screenBrightness}
        notifications={notifications}
        onToggleStart={() => setStartOpen((v) => !v)}
        onAppClick={handleTaskbarAppClick}
        onToggleWifi={() => setWifiConnected((w) => !w)}
        onChangeVolume={setVolume}
        onChangeBrightness={setScreenBrightness}
        onShowDesktop={() => {
          setWindows((prev) => prev.map((w) => ({ ...w, isMinimized: true })));
          setActiveWindowId(null);
        }}
        onClearNotifications={() => setNotifications([])}
        onOpenNotificationApp={(appId) => openApp(appId)}
      />
    </div>
  );
}

export default App;
