import React, { useState } from 'react';
import {
  FileText,
  Folder,
  Image as ImageIcon,
  Lock,
  Trash2,
  Unlock,
} from 'lucide-react';
import type { FileNode } from '../../types/os';
import { INITIAL_FILES } from '../../data/caseData';
import type { PorchCapturePayload } from './PorchCamApp';
import { sound } from '../../utils/sound';

interface FileExplorerAppProps {
  initialFolderId?: string;
  downloadedCaptures?: PorchCapturePayload[];
  currentTimeStr?: string;
  onOpenPhoto?: (photoId: string) => void;
  onOpenPdf?: (fileId: string, name: string) => void;
  onOpenTextFile?: (fileId: string, name: string) => void;
}

export const FileExplorerApp: React.FC<FileExplorerAppProps> = ({
  initialFolderId,
  downloadedCaptures = [],
  currentTimeStr = '',
  onOpenPhoto,
  onOpenPdf,
  onOpenTextFile,
}) => {
  const [currentFolderId, setCurrentFolderId] = useState<string>(
    initialFolderId || 'documents'
  );
  const [selectedFile, setSelectedFile] = useState<FileNode | null>(null);
  const [unlockedIds, setUnlockedIds] = useState<Record<string, boolean>>({});
  const [vaultInput, setVaultInput] = useState('');
  const [vaultError, setVaultError] = useState(false);
  const [timeLockMsg, setTimeLockMsg] = useState<string | null>(null);

  const rootFolders = INITIAL_FILES.filter((f) => f.parentId === null && f.type === 'folder');
  const currentFolder = INITIAL_FILES.find((f) => f.id === currentFolderId);

  const extraDesktopFiles: FileNode[] =
    currentFolderId === 'desktop'
      ? downloadedCaptures.map((cap) => ({
          id: cap.id,
          name: cap.filename,
          type: 'image',
          parentId: 'desktop',
          size: '1.2 MB',
          modified: cap.dateTaken,
          photoId: cap.id,
        }))
      : [];

  const filesInFolder = [
    ...INITIAL_FILES.filter((f) => f.parentId === currentFolderId && !f.hidden),
    ...extraDesktopFiles,
  ];

  const handleSelectFile = (file: FileNode) => {
    sound.playClick();
    setSelectedFile(file);
    setVaultInput('');
    setVaultError(false);
  };

  const handleOpenFile = (file: FileNode) => {
    sound.playClick();
    if (file.type === 'folder') {
      if (file.opensAtTime && currentTimeStr !== file.opensAtTime) {
        setTimeLockMsg(`This folder opens at ${file.opensAtTime}`);
        return;
      }
      setTimeLockMsg(null);
      setCurrentFolderId(file.id);
      setSelectedFile(null);
      return;
    }
    if (file.type === 'image' && file.photoId && onOpenPhoto) {
      onOpenPhoto(file.photoId);
      return;
    }
    if (file.type === 'pdf' && onOpenPdf) {
      onOpenPdf(file.id, file.name);
      return;
    }
    if (file.type === 'text' && onOpenTextFile) {
      onOpenTextFile(file.id, file.name);
      return;
    }
    setSelectedFile(file);
  };

  const handleUnlockVault = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) return;
    if (vaultInput.trim() === selectedFile.lockedPassword) {
      sound.playUnlock();
      setUnlockedIds((prev) => ({ ...prev, [selectedFile.id]: true }));
      setVaultError(false);
    } else {
      sound.playError();
      setVaultError(true);
    }
  };

  const isLocked =
    selectedFile && selectedFile.lockedPassword && !unlockedIds[selectedFile.id];

  return (
    <div className="relative flex h-full text-slate-200 text-sm">
      {timeLockMsg && (
        <div
          onClick={() => setTimeLockMsg(null)}
          className="absolute inset-0 z-30 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xs rounded-xl bg-[#242424] border border-white/15 p-5 shadow-2xl text-center space-y-3 animate-window-open"
          >
            <Lock className="w-6 h-6 text-amber-400 mx-auto" />
            <div className="text-sm font-semibold text-white">Folder Locked</div>
            <div className="text-xs text-slate-300">{timeLockMsg}</div>
            <button
              type="button"
              onClick={() => setTimeLockMsg(null)}
              className="px-4 py-1.5 rounded-md bg-[#0078d4] hover:bg-[#106ebe] text-xs font-medium text-white cursor-pointer"
            >
              OK
            </button>
          </div>
        </div>
      )}
      {/* Sidebar */}
      <div className="w-48 shrink-0 bg-[#202020] border-r border-white/10 p-2.5 flex flex-col">
        <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
          Quick access
        </div>
        <div className="space-y-0.5 mt-1">
          {rootFolders.map((folder) => {
            const active = folder.id === currentFolderId;
            return (
              <button
                key={folder.id}
                type="button"
                onClick={() => {
                  sound.playClick();
                  setCurrentFolderId(folder.id);
                  setSelectedFile(null);
                }}
                className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-md text-xs transition-colors cursor-default ${
                  active
                    ? 'bg-white/10 text-white font-medium'
                    : 'hover:bg-white/5 text-slate-300'
                }`}
              >
                {folder.id === 'recycle' ? (
                  <Trash2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                ) : (
                  <Folder className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                )}
                <span className="truncate">{folder.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main area */}
      <div className="flex-1 flex flex-col min-w-0 bg-[#191919]">
        {/* Address bar */}
        <div className="h-10 px-4 border-b border-white/10 flex items-center justify-between bg-[#202020] text-xs text-slate-300">
          <div className="flex items-center gap-1.5">
            <span>This PC</span>
            <span>&gt;</span>
            <span className="text-white font-medium">{currentFolder?.name}</span>
          </div>
          <span className="text-slate-400">{filesInFolder.length} items</span>
        </div>

        <div className="flex-1 flex min-h-0">
          {/* File list */}
          <div className="flex-1 overflow-y-auto p-3 space-y-0.5">
            {filesInFolder.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-slate-500">
                This folder is empty.
              </div>
            ) : (
              filesInFolder.map((file) => {
                const isSelected = selectedFile?.id === file.id;
                const locked = file.lockedPassword && !unlockedIds[file.id];
                return (
                  <button
                    key={file.id}
                    type="button"
                    onClick={() => handleSelectFile(file)}
                    onDoubleClick={() => handleOpenFile(file)}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-left transition-colors cursor-default ${
                      isSelected
                        ? 'bg-white/12 border border-white/15'
                        : 'hover:bg-white/5 border border-transparent'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      {file.type === 'folder' ? (
                        <Folder className="w-4 h-4 text-amber-400 shrink-0" />
                      ) : file.type === 'vault' ? (
                        locked ? (
                          <Lock className="w-4 h-4 text-rose-400 shrink-0" />
                        ) : (
                          <Unlock className="w-4 h-4 text-emerald-400 shrink-0" />
                        )
                      ) : file.type === 'image' ? (
                        <ImageIcon className="w-4 h-4 text-sky-400 shrink-0" />
                      ) : file.type === 'pdf' ? (
                        <FileText className="w-4 h-4 text-rose-400 shrink-0" />
                      ) : (
                        <FileText className="w-4 h-4 text-slate-300 shrink-0" />
                      )}
                      <span className="text-xs text-slate-100 truncate">{file.name}</span>
                    </div>
                    <div className="flex items-center gap-4 text-[11px] text-slate-500 shrink-0">
                      <span>{file.size || '--'}</span>
                      <span className="hidden sm:inline">{file.modified}</span>
                    </div>
                  </button>
                );
              })
            )}
          </div>

          {/* Vault Unlock Pane (only shown for locked vaults) */}
          {selectedFile && selectedFile.type === 'vault' && (
            <div className="w-72 md:w-80 shrink-0 border-l border-white/10 bg-[#1c1c1c] p-5 flex flex-col overflow-y-auto">
              <div className="text-xs font-semibold text-white truncate mb-1">
                {selectedFile.name}
              </div>
              <div className="text-[11px] text-slate-400 mb-4 pb-3 border-b border-white/10">
                Modified: {selectedFile.modified}
              </div>

              {isLocked ? (
                <form onSubmit={handleUnlockVault} className="space-y-3">
                  <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs text-rose-200">
                    <div className="font-semibold flex items-center gap-1.5 mb-1">
                      <Lock className="w-3.5 h-3.5" /> Protected Archive
                    </div>
                    <p className="text-[11px] text-rose-200/80">{selectedFile.passwordHint}</p>
                  </div>
                  <input
                    type="password"
                    value={vaultInput}
                    onChange={(e) => setVaultInput(e.target.value)}
                    placeholder="Enter PIN..."
                    className="w-full px-3 py-2 rounded-lg bg-[#141414] border border-white/15 text-xs text-white focus:outline-none focus:border-sky-400"
                  />
                  {vaultError && (
                    <p className="text-[11px] text-rose-400">Incorrect PIN.</p>
                  )}
                  <button
                    type="submit"
                    className="w-full py-2 rounded-lg bg-[#0078d4] hover:bg-[#106ebe] text-xs font-medium text-white transition-colors cursor-default"
                  >
                    Unlock
                  </button>
                </form>
              ) : (
                <pre className="text-xs text-slate-200 whitespace-pre-wrap font-mono leading-relaxed">
                  {selectedFile.content}
                </pre>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
