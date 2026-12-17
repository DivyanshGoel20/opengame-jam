import React, { useState } from 'react';
import { FileText, ZoomIn, ZoomOut } from 'lucide-react';
import { INITIAL_FILES } from '../../data/caseData';
import { sound } from '../../utils/sound';

interface PdfViewerAppProps {
  fileId?: string;
}

export const PdfViewerApp: React.FC<PdfViewerAppProps> = ({ fileId }) => {
  const [zoom, setZoom] = useState(100);
  const file =
    INITIAL_FILES.find((f) => f.id === fileId) ||
    INITIAL_FILES.find((f) => f.type === 'pdf');

  if (!file) {
    return (
      <div className="h-full flex items-center justify-center text-xs text-slate-400">
        No PDF selected.
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-[#2b2b2b] text-slate-200">
      {/* Realistic PDF Reader Toolbar */}
      <div className="h-10 px-4 bg-[#323232] border-b border-white/10 flex items-center justify-between shrink-0 text-xs">
        <div className="flex items-center gap-2 min-w-0">
          <FileText className="w-4 h-4 text-rose-400 shrink-0" />
          <span className="font-medium text-white truncate">{file.name}</span>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-slate-400 hidden sm:inline mr-2">Page 1 of 1</span>
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              setZoom((z) => Math.max(60, z - 15));
            }}
            className="p-1.5 rounded hover:bg-white/10 text-slate-300 cursor-default"
            title="Zoom out"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <span className="w-11 text-center font-mono text-[11px]">{zoom}%</span>
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              setZoom((z) => Math.min(160, z + 15));
            }}
            className="p-1.5 rounded hover:bg-white/10 text-slate-300 cursor-default"
            title="Zoom in"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Document Page Canvas */}
      <div className="flex-1 overflow-auto p-6 sm:p-10 flex justify-center items-start bg-[#1e1e1e]">
        <div
          style={{
            transform: `scale(${zoom / 100})`,
            transformOrigin: 'top center',
          }}
          className="w-full max-w-[680px] min-h-[760px] bg-white text-slate-900 shadow-[0_12px_40px_rgba(0,0,0,0.6)] rounded-sm px-10 py-12 transition-transform"
        >
          <div className="border-b border-slate-200 pb-4 mb-6 flex items-center justify-between text-[11px] text-slate-400">
            <span>{file.name}</span>
            <span>{file.modified}</span>
          </div>
          <pre className="whitespace-pre-wrap font-sans text-sm leading-7 text-slate-800">
            {file.content}
          </pre>
        </div>
      </div>
    </div>
  );
};
