import React, { useState } from 'react';
import {
  Eye,
  EyeOff,
  FileText,
  Folder,
  Image as ImageIcon,
  Lock,
  Trash2,
  Unlock,
} from 'lucide-react';
import type { FileNode } from '../../types/os';
import { INITIAL_FILES } from '../../data/caseData';
import { sound } from '../../utils/sound';

interface FileExplorerAppProps {
  initialFolderId?: string;
  onOpenPhoto?: (photoId: string) => void;
}

export const FileExplorerApp: React.FC<FileExplorerAppProps> = ({
  initialFolderId,
  onOpenPhoto,
}) => {
  const [currentFolderId, setCurrentFolderId] = useState<string>(
    initialFolderId || 'documents'
  );
  const [showHidden, setShowHidden] = useState(false);
  const [selectedFile, setSelectedFile] = useState<FileNode | null>(null);
  const [unlockedIds, setUnlockedIds] = useState<Record<string, boolean>>({});
  const [vaultInput, setVaultInput] = useState('');
  const [vaultError, setVaultError] = useState(false);

  const rootFolders = INITIAL_FILES.filter((f) => f.parentId === null && f.type === 'folder');
  const currentFolder = rootFolders.find((f) => f.id === currentFolderId);

  const filesInFolder = INITIAL_FILES.filter(
    (f) => f.parentId === currentFolderId && (showHidden || !f.hidden)
  );

  const handleOpenFile = (file: FileNode) => {
    sound.playClick();
    if (file.type === 'image' && file.photoId && onOpenPhoto) {
      onOpenPhoto(file.photoId);
      return;
    }
    setSelectedFile(file);
    setVaultInput('');
    setVaultError(false);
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
    <div className="flex h-full text-slate-200 text-sm">
      {/* Sidebar */}
      <div className="w-44 shrink-0 bg-slate-900/70 border-r border-white/10 p-2.5 flex flex-col justify-between">
        <div className="space-y-1">
          <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            Quick Access
          </div>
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
                className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
                  active
                    ? 'bg-sky-500/20 text-sky-300 font-medium'
                    : 'hover:bg-white/5 text-slate-300'
                }`}
              >
                {folder.id === 'recycle' ? (
                  <Trash2 className="w-3.5 h-3.5 text-slate-400" />
                ) : (
                  <Folder className="w-3.5 h-3.5 text-amber-400" />
                )}
                <span className="truncate">{folder.name}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => {
            sound.playClick();
            setShowHidden((v) => !v);
          }}
          className={`flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs border transition-colors cursor-pointer ${
            showHidden
              ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
              : 'bg-white/5 border-white/10 text-slate-400 hover:text-slate-200'
          }`}
        >
          {showHidden ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
          <span>{showHidden ? 'Hidden: Shown' : 'Show Hidden'}</span>
        </button>
      </div>

      {/* Main area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Address bar */}
        <div className="h-10 px-4 border-b border-white/10 flex items-center justify-between bg-[#202020] text-xs text-slate-300">
          <div className="flex items-center gap-1.5">
            <span>This PC</span>
            <span>&gt;</span>
            <span className="text-white font-medium">{currentFolder?.name}</span>
          </div>
          <span>{filesInFolder.length} items</span>
        </div>

        <div className="flex-1 flex min-h-0">
          {/* File list */}
          <div className="flex-1 overflow-y-auto p-3 space-y-1">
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
                    onClick={() => handleOpenFile(file)}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-left transition-colors cursor-pointer ${
                      isSelected ? 'bg-sky-500/20 border border-sky-400/30' : 'hover:bg-white/5 border border-transparent'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      {file.type === 'vault' ? (
                        locked ? (
                          <Lock className="w-4 h-4 text-rose-400 shrink-0" />
                        ) : (
                          <Unlock className="w-4 h-4 text-emerald-400 shrink-0" />
                        )
                      ) : file.type === 'image' ? (
                        <ImageIcon className="w-4 h-4 text-sky-400 shrink-0" />
                      ) : (
                        <FileText className="w-4 h-4 text-slate-300 shrink-0" />
                      )}
                      <span
                        className={`text-xs truncate ${
                          file.hidden ? 'text-amber-300/90 italic' : 'text-slate-100'
                        }`}
                      >
                        {file.name}
                      </span>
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

          {/* Preview Pane */}
          {selectedFile && (
            <div className="w-72 md:w-96 shrink-0 border-l border-white/10 bg-[#1c1c1c] p-5 flex flex-col overflow-y-auto">
              <div className="text-xs font-semibold text-white truncate mb-1">
                {selectedFile.name}
              </div>
              <div className="text-[11px] text-slate-400 mb-3 pb-3 border-b border-white/10">
                Modified: {selectedFile.modified}
              </div>

              {isLocked ? (
                <form onSubmit={handleUnlockVault} className="space-y-3">
                  <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs text-rose-200">
                    <div className="font-semibold flex items-center gap-1.5 mb-1">
                      <Lock className="w-3.5 h-3.5" /> Encrypted Vault
                    </div>
                    <p className="text-[11px] text-rose-200/80">{selectedFile.passwordHint}</p>
                  </div>
                  <input
                    type="password"
                    value={vaultInput}
                    onChange={(e) => setVaultInput(e.target.value)}
                    placeholder="Enter Vault PIN..."
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-white/15 text-xs text-white focus:outline-none focus:border-sky-400"
                  />
                  {vaultError && (
                    <p className="text-[11px] text-rose-400">Invalid decryption key.</p>
                  )}
                  <button
                    type="submit"
                    className="w-full py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-xs font-medium text-white transition-colors cursor-pointer"
                  >
                    Decrypt File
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
