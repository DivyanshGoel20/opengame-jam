import React, { useEffect, useRef, useState } from 'react';
import { FileText, Folder, Image as ImageIcon, Power, Search } from 'lucide-react';
import type { AppId, FileNode } from '../../types/os';
import { INITIAL_FILES, LAPTOP_CONFIG } from '../../data/caseData';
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
  onOpenFileNode: (file: FileNode) => void;
  onShutDown: () => void;
  onClose: () => void;
}

export const StartMenu: React.FC<StartMenuProps> = ({
  isOpen,
  apps,
  onOpenApp,
  onOpenFileNode,
  onShutDown,
  onClose,
}) => {
  const [query, setQuery] = useState('');
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setQuery('');
      return;
    }
    const onPointerDown = (e: PointerEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        const target = e.target as HTMLElement;
        if (target.closest('[data-start-button="true"]')) return;
        onClose();
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const trimmed = query.trim().toLowerCase();

  const filteredApps = apps.filter(
    (a) =>
      a.name.toLowerCase().includes(trimmed) ||
      a.subtitle.toLowerCase().includes(trimmed)
  );

  const filteredFiles = trimmed
    ? INITIAL_FILES.filter(
        (f) => !f.hidden && f.name.toLowerCase().includes(trimmed)
      ).slice(0, 6)
    : [];

  return (
    <div
      ref={menuRef}
      onClick={(e) => e.stopPropagation()}
      className="fixed bottom-14 left-1/2 -translate-x-1/2 w-[560px] max-w-[95vw] rounded-xl bg-[#242424]/92 backdrop-blur-2xl border border-white/15 shadow-[0_24px_72px_rgba(0,0,0,0.75)] z-[9998] overflow-hidden animate-window-open"
    >
      <div className="p-6 space-y-5">
        {/* Windows 11 Search Bar */}
        <div className="flex items-center gap-2.5 px-3.5 py-2 rounded-full bg-[#1a1a1a]/90 border border-white/10 border-b-[#60cdff]/60 focus-within:border-[#60cdff]">
          <Search className="w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search for apps, files, and documents"
            autoFocus
            className="w-full bg-transparent text-xs text-white placeholder-slate-400 focus:outline-none"
          />
        </div>

        {/* File Search Results when typing */}
        {trimmed && (
          <div>
            <div className="text-xs font-semibold text-white mb-2 px-1">
              Documents &amp; Files
            </div>
            {filteredFiles.length === 0 ? (
              <div className="px-2 py-2 text-xs text-slate-500">No matching files</div>
            ) : (
              <div className="space-y-1">
                {filteredFiles.map((file) => (
                  <button
                    key={file.id}
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      onOpenFileNode(file);
                      onClose();
                    }}
                    className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg hover:bg-white/10 text-left cursor-default"
                  >
                    {file.type === 'folder' ? (
                      <Folder className="w-4 h-4 text-amber-400 shrink-0" />
                    ) : file.type === 'image' ? (
                      <ImageIcon className="w-4 h-4 text-sky-400 shrink-0" />
                    ) : file.type === 'pdf' ? (
                      <FileText className="w-4 h-4 text-rose-400 shrink-0" />
                    ) : (
                      <FileText className="w-4 h-4 text-slate-300 shrink-0" />
                    )}
                    <span className="text-xs text-white truncate">{file.name}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Pinned / Matching Apps */}
        <div>
          <div className="flex items-center justify-between mb-3 px-1">
            <span className="text-xs font-semibold text-white">
              {trimmed ? 'Apps' : 'Pinned'}
            </span>
          </div>
          <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
            {filteredApps.map((app) => (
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

        {/* Recommended Section (when not searching) */}
        {!trimmed && (
          <div>
            <div className="text-xs font-semibold text-white mb-2.5 px-1">Recommended</div>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => {
                  const bio = INITIAL_FILES.find((f) => f.id === 'sn-bio');
                  if (bio) onOpenFileNode(bio);
                  onClose();
                }}
                className="flex items-center gap-2.5 p-2 rounded-lg hover:bg-white/10 text-left cursor-default"
              >
                <FileText className="w-5 h-5 text-sky-300 shrink-0" />
                <div className="min-w-0">
                  <div className="text-xs text-white truncate">Bio_Chapter7_Notes.txt</div>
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
        )}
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

        <button
          type="button"
          onClick={() => {
            sound.playWindowClose();
            onClose();
            onShutDown();
          }}
          title="Shut down"
          className="p-2 rounded-md hover:bg-white/10 text-slate-200 transition-colors cursor-default"
        >
          <Power className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
