import React, { useEffect, useState } from 'react';
import { Lock, NotebookPen, StickyNote } from 'lucide-react';
import { INITIAL_NOTES } from '../../data/caseData';
import { sound } from '../../utils/sound';

const STORAGE_KEY = 'lumenos_player_scratchpad_v1';

export const NotesApp: React.FC = () => {
  const [selectedId, setSelectedId] = useState<string>('scratchpad');
  const [unlocked, setUnlocked] = useState<Record<string, boolean>>({});
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState(false);
  const [scratchpad, setScratchpad] = useState<string>(() => {
    try {
      return (
        localStorage.getItem(STORAGE_KEY) ||
        'INVESTIGATOR SCRATCHPAD\n-----------------------\nUse this space to track suspects, PINs, and locations.\n\n- PIN found in IMG_4092: \n- Suspect: \n- Location: '
      );
    } catch {
      return '';
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, scratchpad);
    } catch {
      // ignore storage errors
    }
  }, [scratchpad]);

  const activeNote = INITIAL_NOTES.find((n) => n.id === selectedId);
  const isLocked =
    activeNote && activeNote.lockedPassword && !unlocked[activeNote.id];

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeNote) return;
    if (pinInput.trim() === activeNote.lockedPassword) {
      sound.playUnlock();
      setUnlocked((p) => ({ ...p, [activeNote.id]: true }));
      setPinError(false);
    } else {
      sound.playError();
      setPinError(true);
    }
  };

  return (
    <div className="flex h-full text-slate-200">
      {/* Sidebar */}
      <div className="w-52 shrink-0 border-r border-white/10 bg-slate-900/70 p-2.5 space-y-1.5">
        <button
          type="button"
          onClick={() => {
            sound.playClick();
            setSelectedId('scratchpad');
          }}
          className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-left transition-colors cursor-pointer ${
            selectedId === 'scratchpad'
              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 font-medium'
              : 'hover:bg-white/5 text-slate-300 border border-transparent'
          }`}
        >
          <NotebookPen className="w-3.5 h-3.5 shrink-0" />
          <span>My Case Scratchpad</span>
        </button>

        <div className="pt-2 px-2 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
          Owner's Notes
        </div>

        {INITIAL_NOTES.map((note) => {
          const active = note.id === selectedId;
          const locked = note.lockedPassword && !unlocked[note.id];
          return (
            <button
              key={note.id}
              type="button"
              onClick={() => {
                sound.playClick();
                setSelectedId(note.id);
                setPinInput('');
                setPinError(false);
              }}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs text-left transition-colors cursor-pointer ${
                active
                  ? 'bg-sky-500/20 text-sky-300 border border-sky-400/30'
                  : 'hover:bg-white/5 text-slate-300 border border-transparent'
              }`}
            >
              <span className="flex items-center gap-2 truncate">
                <StickyNote className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span className="truncate">{note.title}</span>
              </span>
              {locked && <Lock className="w-3 h-3 text-rose-400 shrink-0" />}
            </button>
          );
        })}
      </div>

      {/* Editor / Viewer */}
      <div className="flex-1 flex flex-col p-5 bg-slate-950/50">
        {selectedId === 'scratchpad' ? (
          <>
            <div className="text-xs font-semibold text-emerald-300 mb-2">
              My Case Scratchpad (Auto-saved)
            </div>
            <textarea
              value={scratchpad}
              onChange={(e) => setScratchpad(e.target.value)}
              className="flex-1 w-full bg-slate-900/60 border border-white/10 rounded-xl p-4 text-xs font-mono text-slate-200 leading-relaxed focus:outline-none focus:border-emerald-400/50 resize-none"
            />
          </>
        ) : activeNote ? (
          isLocked ? (
            <form onSubmit={handleUnlock} className="m-auto w-full max-w-xs space-y-3 text-center">
              <div className="w-11 h-11 rounded-full bg-rose-500/15 border border-rose-500/30 flex items-center justify-center mx-auto">
                <Lock className="w-5 h-5 text-rose-400" />
              </div>
              <div className="text-sm font-semibold text-white">{activeNote.title}</div>
              <p className="text-xs text-slate-400">Enter PIN to view this protected note.</p>
              <input
                type="password"
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                placeholder="PIN..."
                className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-white/15 text-xs text-white text-center focus:outline-none focus:border-sky-400"
              />
              {pinError && <p className="text-xs text-rose-400">Incorrect PIN.</p>}
              <button
                type="submit"
                className="w-full py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-xs font-medium text-white cursor-pointer"
              >
                Unlock Note
              </button>
            </form>
          ) : (
            <div className="space-y-3">
              <div className="border-b border-white/10 pb-2">
                <h2 className="text-base font-semibold text-white">{activeNote.title}</h2>
                <p className="text-[11px] text-slate-400">Updated {activeNote.updatedAt}</p>
              </div>
              <pre className="text-xs text-slate-200 whitespace-pre-wrap font-mono leading-relaxed">
                {activeNote.content}
              </pre>
            </div>
          )
        ) : null}
      </div>
    </div>
  );
};
