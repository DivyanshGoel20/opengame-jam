import React, { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';

interface CheeseOverlayProps {
  onClose: () => void;
}

// 320x210 semi-transparent Swiss cheese with 6 transparent circular cutouts
// aligned to reveal the 6-digit password when placed over Mail Password.txt
const HOLES = [
  { cx: 52, cy: 52, r: 17 },
  { cx: 196, cy: 52, r: 17 },
  { cx: 124, cy: 102, r: 17 },
  { cx: 268, cy: 102, r: 17 },
  { cx: 88, cy: 154, r: 17 },
  { cx: 232, cy: 154, r: 17 },
];

export const CheeseOverlay: React.FC<CheeseOverlayProps> = ({ onClose }) => {
  const [pos, setPos] = useState({ x: 360, y: 160 });
  const dragRef = useRef<{ startX: number; startY: number; origX: number; origY: number } | null>(
    null
  );

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (!dragRef.current) return;
      setPos({
        x: dragRef.current.origX + (e.clientX - dragRef.current.startX),
        y: dragRef.current.origY + (e.clientY - dragRef.current.startY),
      });
    };
    const onUp = () => {
      dragRef.current = null;
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, []);

  return (
    <div
      style={{ left: pos.x, top: pos.y }}
      onPointerDown={(e) => {
        if ((e.target as HTMLElement).closest('button')) return;
        dragRef.current = {
          startX: e.clientX,
          startY: e.clientY,
          origX: pos.x,
          origY: pos.y,
        };
      }}
      className="fixed z-[9200] w-[320px] h-[210px] select-none cursor-grab active:cursor-grabbing group"
      title="Drag Cheese.exe over text"
    >
      <svg
        viewBox="0 0 320 210"
        className="w-full h-full drop-shadow-[0_14px_26px_rgba(0,0,0,0.55)]"
      >
        <defs>
          <mask id="swiss-cheese-holes">
            <rect width="320" height="210" fill="white" />
            {HOLES.map((h, i) => (
              <circle key={i} cx={h.cx} cy={h.cy} r={h.r} fill="black" />
            ))}
          </mask>
        </defs>

        {/* Semi-transparent Swiss Cheese Block */}
        <path
          d="M14 26 Q160 6 306 24 L314 188 Q160 204 8 188 Z"
          fill="rgba(250, 204, 21, 0.72)"
          stroke="#ca8a04"
          strokeWidth="3.5"
          mask="url(#swiss-cheese-holes)"
        />

        {/* Subtle hole rims */}
        {HOLES.map((h, i) => (
          <circle
            key={i}
            cx={h.cx}
            cy={h.cy}
            r={h.r}
            fill="none"
            stroke="rgba(161, 98, 7, 0.8)"
            strokeWidth="2"
          />
        ))}
      </svg>

      <button
        type="button"
        onClick={onClose}
        className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-slate-900/90 border border-white/20 text-slate-200 hover:bg-rose-600 hover:text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer shadow-lg"
        title="Close Cheese.exe"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};
