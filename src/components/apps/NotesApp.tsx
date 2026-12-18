import React, { useEffect, useState } from 'react';
import { INITIAL_FILES } from '../../data/caseData';

interface NotesAppProps {
  fileId?: string;
}

const STORAGE_KEY = 'maya_notepad_scratch_v1';

export const NotesApp: React.FC<NotesAppProps> = ({ fileId }) => {
  const fileNode = fileId ? INITIAL_FILES.find((f) => f.id === fileId) : null;

  const [text, setText] = useState<string>(() => {
    if (fileNode?.content !== undefined) return fileNode.content;
    try {
      return localStorage.getItem(STORAGE_KEY) || '';
    } catch {
      return '';
    }
  });

  useEffect(() => {
    if (fileNode) {
      setText(fileNode.content || '');
    }
  }, [fileNode]);

  useEffect(() => {
    if (fileNode) return;
    try {
      localStorage.setItem(STORAGE_KEY, text);
    } catch {
      // ignore
    }
  }, [text, fileNode]);

  return (
    <div className="flex flex-col h-full bg-[#191919] text-slate-200">
      {/* Windows 11 Notepad Menu Bar */}
      <div className="h-8 px-3 bg-[#202020] border-b border-white/10 flex items-center text-[11px] text-slate-300 shrink-0">
        <div className="flex items-center gap-4">
          <span className="hover:text-white cursor-default">File</span>
          <span className="hover:text-white cursor-default">Edit</span>
          <span className="hover:text-white cursor-default">View</span>
        </div>
      </div>

      {/* Text Area / Vertical Cheese-Grid Mode for Mail Password.txt */}
      {fileNode?.id === 'secret-mail-pw' ? (
        <div className="flex-1 w-full bg-[#191919] pl-8 pt-6 select-text overflow-auto">
          <div className="inline-grid grid-cols-4">
            {text
              .replace(/\s+/g, '')
              .split('')
              .map((ch, idx) => (
                <div
                  key={idx}
                  className="w-10 h-11 flex items-center justify-center font-mono text-2xl font-bold text-slate-100"
                >
                  {ch}
                </div>
              ))}
          </div>
        </div>
      ) : (
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type something..."
          className="flex-1 w-full bg-[#191919] p-5 text-sm font-mono text-slate-100 leading-relaxed focus:outline-none resize-none"
        />
      )}

      {/* Windows 11 Notepad Status Bar */}
      <div className="h-7 px-4 bg-[#202020] border-t border-white/10 flex items-center justify-between text-[11px] text-slate-400 shrink-0">
        <span>Ln {text.split('\n').length}, Col 1</span>
        <span>{text.length} characters • UTF-8</span>
      </div>
    </div>
  );
};
