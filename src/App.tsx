import { useCallback, useEffect, useState } from 'react';
import {
  FolderOpen,
  RefreshCw,
  X,
} from 'lucide-react';
import {
  AuthenticatorIcon,
  BrowserIcon,
  CalculatorIcon,
  CardsIcon,
  CheeseIcon,
  DiaryIcon,
  DownloadsFolderIcon,
  ExplorerIcon,
  FolderYellowIcon,
  MessagesIcon,
  MinesweeperIcon,
  NotepadIcon,
  PaintIcon,
  PdfDocIcon,
  PhotosIcon,
  PorchCamIcon,
  RecycleBinIcon,
  SnakeIcon,
  TextDocIcon,
} from './components/os/AppIcons';
import type { AppId, FileNode, NotificationToast, WindowState } from './types/os';
import { INITIAL_FILES } from './data/caseData';
import { StartMenu, type AppCatalogItem } from './components/os/StartMenu';
import { Taskbar, type CustomClockTime } from './components/os/Taskbar';
import { WindowFrame } from './components/os/WindowFrame';
import { DesktopPhysicsItems } from './components/os/DesktopPhysicsItems';
import { CheeseOverlay } from './components/os/CheeseOverlay';
import { HomeScreen, type SaveSlotMeta } from './components/os/HomeScreen';
import { IntroCutscene } from './components/os/IntroCutscene';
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
import { PorchCamApp, type PorchCapturePayload } from './components/apps/PorchCamApp';
import { AuthenticatorApp } from './components/apps/AuthenticatorApp';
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
  diaryUnlocked?: boolean;
  crowHasKey?: boolean;
  introSeen?: boolean;
  readThreadIds?: string[];
  iconCells?: Record<string, { col: number; row: number }>;
  downloadedCaptures?: PorchCapturePayload[];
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
    category: 'Productivity',
    pinned: true,
    icon: <ExplorerIcon className="w-11 h-11" />,
  },
  {
    id: 'browser',
    name: 'Browser',
    subtitle: 'Web browser',
    category: 'Productivity',
    pinned: true,
    icon: <BrowserIcon className="w-11 h-11" />,
  },
  {
    id: 'messages',
    name: 'Messages',
    subtitle: 'Chat and messaging',
    category: 'Media & Personal',
    pinned: true,
    icon: <MessagesIcon className="w-11 h-11" />,
  },
  {
    id: 'photos',
    name: 'Photos',
    subtitle: 'View photos',
    category: 'Media & Personal',
    pinned: true,
    icon: <PhotosIcon className="w-11 h-11" />,
  },
  {
    id: 'diary',
    name: 'Personal Diary',
    subtitle: 'Private journal',
    category: 'Media & Personal',
    icon: <DiaryIcon className="w-11 h-11" />,
  },
  {
    id: 'porchcam',
    name: 'PorchView',
    subtitle: 'Front door camera',
    category: 'Media & Personal',
    icon: <PorchCamIcon className="w-11 h-11" />,
  },
  {
    id: 'authenticator',
    name: 'Authenticator',
    subtitle: '2FA verification codes',
    category: 'Productivity',
    icon: <AuthenticatorIcon className="w-11 h-11" />,
  },
  {
    id: 'notes',
    name: 'Notepad',
    subtitle: 'Text editor',
    category: 'Productivity',
    icon: <NotepadIcon className="w-11 h-11" />,
  },
  {
    id: 'calculator',
    name: 'Calculator',
    subtitle: 'Standard calculator',
    category: 'Productivity',
    icon: <CalculatorIcon className="w-11 h-11" />,
  },
  {
    id: 'paint',
    name: 'Paint',
    subtitle: 'Drawing & canvas',
    category: 'Media & Personal',
    icon: <PaintIcon className="w-11 h-11" />,
  },
  {
    id: 'minesweeper',
    name: 'Minesweeper',
    subtitle: 'Classic puzzle game',
    category: 'Games',
    icon: <MinesweeperIcon className="w-11 h-11" />,
  },
  {
    id: 'cards',
    name: 'Card Match',
    subtitle: 'Classic card game',
    category: 'Games',
    icon: <CardsIcon className="w-11 h-11" />,
  },
  {
    id: 'snake',
    name: 'Snake',
    subtitle: 'Classic Snake game',
    category: 'Games',
    icon: <SnakeIcon className="w-11 h-11" />,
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
  porchcam: { w: 780, h: 540 },
  authenticator: { w: 400, h: 430 },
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
  const [diaryUnlocked, setDiaryUnlocked] = useState(
    () => initialSave?.diaryUnlocked ?? false
  );
  const [crowHasKey, setCrowHasKey] = useState(
    () => initialSave?.crowHasKey ?? (initialSave?.diaryUnlocked ? false : true)
  );
  const [introSeen, setIntroSeen] = useState(
    () => initialSave?.introSeen ?? Boolean(initialSave)
  );
  const [readThreadIds, setReadThreadIds] = useState<string[]>(
    () => initialSave?.readThreadIds || []
  );
  const [diaryShake, setDiaryShake] = useState(false);
  const [iconCells, setIconCells] = useState<
    Record<string, { col: number; row: number }>
  >(() => initialSave?.iconCells || {});
  const [downloadedCaptures, setDownloadedCaptures] = useState<PorchCapturePayload[]>(
    () => initialSave?.downloadedCaptures || []
  );
  const [dragIcon, setDragIcon] = useState<{
    id: string;
    x: number;
    y: number;
    targetCol: number;
    targetRow: number;
  } | null>(null);
  const [viewport, setViewport] = useState(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 1280,
    h: typeof window !== 'undefined' ? window.innerHeight : 720,
  }));

  useEffect(() => {
    const onResize = () => setViewport({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  const [screenBrightness, setScreenBrightness] = useState(
    () => initialSave?.screenBrightness ?? 100
  );
  const [notifications, setNotifications] = useState<NotificationToast[]>([]);
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number } | null>(null);
  const [endingTriggered, setEndingTriggered] = useState(false);
  const [cheeseOpen, setCheeseOpen] = useState(false);
  const [customTime, setCustomTime] = useState<CustomClockTime | null>(null);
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
        diaryUnlocked,
        crowHasKey,
        introSeen,
        readThreadIds,
        iconCells,
        downloadedCaptures,
      };
      localStorage.setItem(slotKey(activeSlotId), JSON.stringify(payload));
      localStorage.setItem(ACTIVE_SLOT_KEY, String(activeSlotId));
    } catch {
      // ignore quota errors
    }
  }, [
    activeSlotId,
    playTimeSec,
    windows,
    activeWindowId,
    topZ,
    screenBrightness,
    volume,
    wifiConnected,
    diaryUnlocked,
    crowHasKey,
    introSeen,
    readThreadIds,
    iconCells,
    downloadedCaptures,
  ]);

  const handleSelectSlot = useCallback((slotId: number) => {
    const existing = readSlotData(slotId);
    setWindows(existing?.windows || []);
    setActiveWindowId(existing?.activeWindowId || null);
    setTopZ(existing?.topZ || 10);
    setPlayTimeSec(existing?.playTimeSec || 0);
    setScreenBrightness(existing?.screenBrightness ?? 100);
    setVolume(existing?.volume ?? 80);
    setWifiConnected(existing?.wifiConnected ?? true);
    const unlocked = existing?.diaryUnlocked ?? false;
    setDiaryUnlocked(unlocked);
    setCrowHasKey(existing?.crowHasKey ?? !unlocked);
    setIntroSeen(existing?.introSeen ?? Boolean(existing));
    setReadThreadIds(existing?.readThreadIds || []);
    setIconCells(existing?.iconCells || {});
    setDownloadedCaptures(existing?.downloadedCaptures || []);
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
      if (appId === 'diary' && !diaryUnlocked) {
        sound.playError();
        setDiaryShake(true);
        window.setTimeout(() => setDiaryShake(false), 450);
        return;
      }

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
    [topZ, windows, diaryUnlocked]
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

  const currentTimeStr = (() => {
    if (customTime) {
      return `${customTime.hour}:${String(customTime.minute).padStart(2, '0')} ${customTime.ampm}`;
    }
    const d = new Date();
    const h24 = d.getHours();
    const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
    const m = String(d.getMinutes()).padStart(2, '0');
    const ap = h24 >= 12 ? 'PM' : 'AM';
    return `${h12}:${m} ${ap}`;
  })();

  const renderAppContent = (win: WindowState) => {
    switch (win.appId) {
      case 'explorer':
        return (
          <FileExplorerApp
            initialFolderId={win.payload?.folderId as string | undefined}
            downloadedCaptures={downloadedCaptures}
            currentTimeStr={currentTimeStr}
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
            downloadedCaptures={downloadedCaptures}
          />
        );
      case 'messages':
        return (
          <MessagesApp
            readThreadIds={readThreadIds}
            onMarkThreadRead={(id) =>
              setReadThreadIds((prev) => (prev.includes(id) ? prev : [...prev, id]))
            }
          />
        );
      case 'notes':
        return <NotesApp fileId={win.payload?.fileId as string | undefined} />;
      case 'pdf':
        return <PdfViewerApp fileId={win.payload?.fileId as string | undefined} />;
      case 'browser':
        return (
          <BrowserApp
            wifiConnected={wifiConnected}
            downloadedCaptures={downloadedCaptures}
            onAcceptCookie={() => setCookieSpawnCount((c) => c + 1)}
            onTriggerEnding={() => setEndingTriggered(true)}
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
      case 'porchcam':
        return (
          <PorchCamApp
            onDownloadCapture={(cap) =>
              setDownloadedCaptures((prev) =>
                prev.some((p) => p.id === cap.id) ? prev : [...prev, cap]
              )
            }
          />
        );
      case 'authenticator':
        return <AuthenticatorApp />;
      default:
        return null;
    }
  };

  const getWindowIcon = (win: WindowState) => {
    if (win.appId === 'pdf') return <PdfDocIcon className="w-5 h-5" />;
    const catalog = APP_CATALOG.find((a) => a.id === win.appId);
    return catalog?.icon || <TextDocIcon className="w-5 h-5" />;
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

  if (!introSeen) {
    return <IntroCutscene onComplete={() => setIntroSeen(true)} />;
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

      {/* Draggable Grid-Snapped Desktop Icons (Responsive Column-First Layout) */}
      {(() => {
        const desktopItems = [
          {
            id: 'recycle',
            name: 'Recycle Bin',
            icon: <RecycleBinIcon className="w-11 h-11" />,
            onOpen: () => openApp('explorer', { folderId: 'recycle' }),
          },
          ...APP_CATALOG.filter((app) =>
            [
              'explorer',
              'browser',
              'messages',
              'photos',
              'diary',
              'porchcam',
              'authenticator',
            ].includes(app.id)
          ).map((app) => ({
            id: app.id,
            name: app.name,
            icon: app.icon,
            onOpen: () => openApp(app.id),
          })),
          {
            id: 'school-notes',
            name: 'School Notes',
            icon: <FolderYellowIcon className="w-11 h-11" />,
            onOpen: () => openApp('explorer', { folderId: 'school-notes' }),
          },
          {
            id: 'dt-bio-pdf',
            name: 'Bio_Lab_Report.pdf',
            icon: <PdfDocIcon className="w-11 h-11" />,
            onOpen: () => {
              const f = INITIAL_FILES.find((n) => n.id === 'dt-bio-pdf');
              if (f) openFileNode(f);
            },
          },
          {
            id: 'dt-math-pdf',
            name: 'Math_Practice.pdf',
            icon: <PdfDocIcon className="w-11 h-11" />,
            onOpen: () => {
              const f = INITIAL_FILES.find((n) => n.id === 'dt-math-pdf');
              if (f) openFileNode(f);
            },
          },
          {
            id: 'dt-art-poster',
            name: 'Art_Club_Poster.png',
            icon: <PhotosIcon className="w-11 h-11" />,
            onOpen: () => openApp('photos', { photoId: 'photo-4' }),
          },
          {
            id: 'dt-wishlist',
            name: 'Wishlist_2026.txt',
            icon: <TextDocIcon className="w-11 h-11" />,
            onOpen: () => {
              const f = INITIAL_FILES.find((n) => n.id === 'dt-wishlist');
              if (f) openFileNode(f);
            },
          },
          {
            id: 'dt-downloads',
            name: 'Downloads',
            icon: <DownloadsFolderIcon className="w-11 h-11" />,
            onOpen: () => openApp('explorer', { folderId: 'downloads' }),
          },
          {
            id: 'dt-secret',
            name: 'SECRET',
            icon: <FolderYellowIcon className="w-11 h-11" />,
            onOpen: () => openApp('explorer', { folderId: 'secret-root' }),
          },
          {
            id: 'dt-cheese-exe',
            name: 'Cheese.exe',
            icon: <CheeseIcon className="w-11 h-11" />,
            onOpen: () => {
              sound.playClick();
              setCheeseOpen(true);
            },
          },
          ...downloadedCaptures.map((cap) => ({
            id: `dt-cap-${cap.id}`,
            name: cap.filename,
            icon: <PhotosIcon className="w-11 h-11" />,
            onOpen: () => openApp('photos', { photoId: cap.id }),
          })),
        ];

        const padX = 12;
        const padY = 10;
        const cellW = 98;
        const cellH = 84;
        const rowsPerCol = Math.max(3, Math.floor((viewport.h - 48 - padY * 2) / cellH));
        const maxCols = Math.max(3, Math.floor((viewport.w - padX * 2) / cellW));

        const getEffectiveCell = (id: string, idx: number) => {
          const saved = iconCells[id];
          if (saved) {
            return {
              col: Math.max(0, Math.min(maxCols - 1, saved.col)),
              row: Math.max(0, Math.min(rowsPerCol - 1, saved.row)),
            };
          }
          return {
            col: Math.floor(idx / rowsPerCol),
            row: idx % rowsPerCol,
          };
        };

        return (
          <div className="relative z-10 w-full h-full pointer-events-none">
            {/* Snap Target Outline while dragging */}
            {dragIcon && (
              <div
                style={{
                  transform: `translate3d(${padX + dragIcon.targetCol * cellW}px, ${padY + dragIcon.targetRow * cellH
                    }px, 0)`,
                }}
                className="absolute top-0 left-0 w-24 h-[80px] rounded-[6px] border border-sky-300/60 bg-sky-400/15 pointer-events-none"
              />
            )}

            {desktopItems.map((item, idx) => {
              const cell = getEffectiveCell(item.id, idx);
              const isDraggingThis = dragIcon?.id === item.id;
              const posX = isDraggingThis ? dragIcon.x : padX + cell.col * cellW;
              const posY = isDraggingThis ? dragIcon.y : padY + cell.row * cellH;
              const isSelected = selectedIcon === item.id;
              const isLockedDiary = item.id === 'diary' && !diaryUnlocked;

              const handleIconPointerDown = (e: React.PointerEvent) => {
                if (e.button !== 0) return;
                e.stopPropagation();
                sound.playClick();
                setSelectedIcon(item.id);
                setStartOpen(false);

                const startX = e.clientX;
                const startY = e.clientY;
                const origX = padX + cell.col * cellW;
                const origY = padY + cell.row * cellH;
                let moved = false;
                let finalCol = cell.col;
                let finalRow = cell.row;

                const onMove = (ev: PointerEvent) => {
                  const dx = ev.clientX - startX;
                  const dy = ev.clientY - startY;
                  if (!moved && Math.hypot(dx, dy) < 6) return;
                  moved = true;
                  const curX = Math.max(4, Math.min(viewport.w - 100, origX + dx));
                  const curY = Math.max(4, Math.min(viewport.h - 132, origY + dy));
                  finalCol = Math.max(
                    0,
                    Math.min(maxCols - 1, Math.round((curX - padX) / cellW))
                  );
                  finalRow = Math.max(
                    0,
                    Math.min(rowsPerCol - 1, Math.round((curY - padY) / cellH))
                  );
                  setDragIcon({
                    id: item.id,
                    x: curX,
                    y: curY,
                    targetCol: finalCol,
                    targetRow: finalRow,
                  });
                };

                const onUp = () => {
                  window.removeEventListener('pointermove', onMove);
                  window.removeEventListener('pointerup', onUp);
                  if (!moved) return;

                  setDragIcon(null);
                  setIconCells((prev) => {
                    // Build current full cell map so we can cleanly swap if target is occupied
                    const nextMap: Record<string, { col: number; row: number }> = { ...prev };
                    let occupantId: string | null = null;
                    desktopItems.forEach((other, oIdx) => {
                      if (other.id === item.id) return;
                      const oCell = prev[other.id]
                        ? {
                          col: Math.max(0, Math.min(maxCols - 1, prev[other.id].col)),
                          row: Math.max(0, Math.min(rowsPerCol - 1, prev[other.id].row)),
                        }
                        : {
                          col: Math.floor(oIdx / rowsPerCol),
                          row: oIdx % rowsPerCol,
                        };
                      if (oCell.col === finalCol && oCell.row === finalRow) {
                        occupantId = other.id;
                      }
                    });

                    nextMap[item.id] = { col: finalCol, row: finalRow };
                    if (occupantId) {
                      nextMap[occupantId] = { col: cell.col, row: cell.row };
                    }
                    return nextMap;
                  });
                };

                window.addEventListener('pointermove', onMove);
                window.addEventListener('pointerup', onUp);
              };

              return (
                <button
                  key={item.id}
                  type="button"
                  onPointerDown={handleIconPointerDown}
                  onClick={(e) => e.stopPropagation()}
                  onDoubleClick={(e) => {
                    e.stopPropagation();
                    item.onOpen();
                  }}
                  style={{
                    transform: `translate3d(${posX}px, ${posY}px, 0)`,
                    zIndex: isDraggingThis ? 30 : 1,
                  }}
                  className={`absolute top-0 left-0 w-24 py-1.5 px-1 rounded-[6px] flex flex-col items-center gap-1 cursor-default pointer-events-auto border ${isDraggingThis ? 'opacity-90 scale-105' : 'transition-transform duration-150'
                    } ${isSelected
                      ? 'bg-white/20 border-white/30'
                      : 'hover:bg-white/10 border-transparent'
                    } ${isLockedDiary && diaryShake ? 'animate-pulse' : ''}`}
                >
                  <div className="relative drop-shadow-[0_3px_8px_rgba(0,0,0,0.65)]">
                    {item.icon}

                    {/* Interlocking Metallic Chains & Red Padlock on Personal Diary Icon */}
                    {isLockedDiary && (
                      <div
                        data-diary-lock="true"
                        className="absolute -inset-2 pointer-events-none flex items-center justify-center"
                      >
                        <svg
                          viewBox="0 0 64 64"
                          className="w-full h-full drop-shadow-[0_3px_6px_rgba(0,0,0,0.9)]"
                        >
                          <defs>
                            <linearGradient id="linkLight" x1="0" y1="0" x2="1" y2="1">
                              <stop offset="0%" stopColor="#f8fafc" />
                              <stop offset="50%" stopColor="#94a3b8" />
                              <stop offset="100%" stopColor="#334155" />
                            </linearGradient>
                            <linearGradient id="iconRedLock" x1="0" y1="0" x2="1" y2="1">
                              <stop offset="0%" stopColor="#f87171" />
                              <stop offset="55%" stopColor="#dc2626" />
                              <stop offset="100%" stopColor="#7f1d1d" />
                            </linearGradient>
                          </defs>

                          {/* Diagonal 1 interlocking links (top-left -> bottom-right) */}
                          {[10, 19, 28, 37, 46, 54].map((p, i) => (
                            <rect
                              key={`c1-${i}`}
                              x={p - 5}
                              y={p - 2.6}
                              width="10"
                              height="5.2"
                              rx="2.6"
                              transform={`rotate(45 ${p} ${p})`}
                              fill={i % 2 === 0 ? 'none' : '#0f172a'}
                              stroke="url(#linkLight)"
                              strokeWidth="2.2"
                            />
                          ))}

                          {/* Diagonal 2 interlocking links (top-right -> bottom-left) */}
                          {[10, 19, 28, 37, 46, 54].map((p, i) => (
                            <rect
                              key={`c2-${i}`}
                              x={64 - p - 5}
                              y={p - 2.6}
                              width="10"
                              height="5.2"
                              rx="2.6"
                              transform={`rotate(-45 ${64 - p} ${p})`}
                              fill={i % 2 === 0 ? 'none' : '#0f172a'}
                              stroke="url(#linkLight)"
                              strokeWidth="2.2"
                            />
                          ))}

                          {/* Center Red Padlock */}
                          <path
                            d="M25.5 27.5 V21.5 C25.5 16.5, 38.5 16.5, 38.5 21.5 V27.5"
                            fill="none"
                            stroke="#e2e8f0"
                            strokeWidth="3.2"
                            strokeLinecap="round"
                          />
                          <rect
                            x="20.5"
                            y="26.5"
                            width="23"
                            height="19.5"
                            rx="4"
                            fill="url(#iconRedLock)"
                            stroke="#fecaca"
                            strokeWidth="1.2"
                          />
                          <circle cx="32" cy="34.5" r="2.2" fill="#1e0707" />
                          <path d="M30.8 36 L33.2 36 L33.8 41.5 L30.2 41.5 Z" fill="#1e0707" />
                        </svg>
                      </div>
                    )}
                  </div>

                  <span className="text-[11px] text-white text-center leading-tight break-words w-full drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)]">
                    {item.name}
                  </span>
                </button>
              );
            })}
          </div>
        );
      })()}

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
      <DesktopPhysicsItems
        cookieSpawnCount={cookieSpawnCount}
        crowHasKey={crowHasKey}
        diaryUnlocked={diaryUnlocked}
        onCrowDropKey={() => setCrowHasKey(false)}
        onUnlockDiary={() => setDiaryUnlocked(true)}
      />

      {/* Draggable Translucent Cheese.exe */}
      {cheeseOpen && <CheeseOverlay onClose={() => setCheeseOpen(false)} />}

      {/* Windows 11 Taskbar */}
      <Taskbar
        apps={APP_CATALOG}
        windows={windows}
        activeWindowId={activeWindowId}
        startOpen={startOpen}
        wifiConnected={wifiConnected}
        volume={volume}
        screenBrightness={screenBrightness}
        customTime={customTime}
        onToggleStart={() => setStartOpen((v) => !v)}
        onAppClick={handleTaskbarAppClick}
        onToggleWifi={() => setWifiConnected((w) => !w)}
        onChangeVolume={setVolume}
        onChangeBrightness={setScreenBrightness}
        onChangeCustomTime={setCustomTime}
        onShowDesktop={() => {
          setWindows((prev) => prev.map((w) => ({ ...w, isMinimized: true })));
          setActiveWindowId(null);
        }}
      />

      {/* Ending Cutscene Trigger Placeholder */}
      {endingTriggered && (
        <div className="fixed inset-0 z-[10000] bg-black/95 backdrop-blur-md flex items-center justify-center p-6 animate-window-open">
          <div className="max-w-lg w-full rounded-2xl bg-[#14171f] border border-emerald-500/35 p-8 text-center space-y-5 shadow-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-xs font-semibold uppercase tracking-wider">
              SOS Dispatch Confirmed
            </div>
            <h2 className="text-2xl font-bold text-white">
              Units Dispatched to 418 North Harbor Rd
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Harbor PD received your verified SOS report on Julian Vance. Final manga-style
              rescue cutscene will play here.
            </p>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setEndingTriggered(false)}
                className="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-medium text-white cursor-pointer"
              >
                Back to Desktop
              </button>
              <button
                type="button"
                onClick={() => {
                  setEndingTriggered(false);
                  handleShutDown();
                }}
                className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white cursor-pointer"
              >
                Main Menu
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
