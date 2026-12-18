import React, { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';

interface CheeseOverlayProps {
  onClose: () => void;
}

// 220x320 opaque vertical Swiss cheese wedge with 6 transparent circular cutouts
// aligned to reveal 7 3 9 2 0 4 when placed over Mail Password.txt
const HOLES = [
  { cx: 92, cy: 46, r: 17 },
  { cx: 172, cy: 90, r: 17 },
  { cx: 52, cy: 134, r: 17 },
  { cx: 132, cy: 178, r: 17 },
  { cx: 92, cy: 222, r: 17 },
  { cx: 172, cy: 266, r: 17 },
];

export const CheeseOverlay: React.FC<CheeseOverlayProps> = ({ onClose }) => {
  const [pos, setPos] = useState({ x: 380, y: 110 });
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
      className="fixed z-[9200] w-[220px] h-[320px] select-none cursor-grab active:cursor-grabbing group"
      title="Drag Cheese.exe over text"
    >
      <svg
        viewBox="0 0 220 320"
        className="w-full h-full drop-shadow-[0_18px_32px_rgba(0,0,0,0.65)]"
      >
        <defs>
          <linearGradient id="swissCheeseBody" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fde047" />
            <stop offset="48%" stopColor="#facc15" />
            <stop offset="100%" stopColor="#ca8a04" />
          </linearGradient>
          <linearGradient id="swissCheeseRind" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#eab308" />
            <stop offset="100%" stopColor="#a16207" />
          </linearGradient>
          <mask id="swiss-cheese-holes">
            <rect width="220" height="320" fill="white" />
            {HOLES.map((h, i) => (
              <circle key={i} cx={h.cx} cy={h.cy} r={h.r} fill="black" />
            ))}
          </mask>
        </defs>

        {/* Opaque Vertical Swiss Cheese Block (masks out everything except the 6 holes) */}
        <g mask="url(#swiss-cheese-holes)">
          {/* Main Cheese Face */}
          <path
            d="M16 14 Q110 4 204 16 Q212 160 206 304 Q110 314 14 304 Q8 160 16 14 Z"
            fill="url(#swissCheeseBody)"
            stroke="url(#swissCheeseRind)"
            strokeWidth="5"
          />
          {/* Subtle top-left highlight & bottom-right shading for realistic depth */}
          <path
            d="M22 22 Q110 12 198 22 L198 52 Q110 42 22 52 Z"
            fill="#fef08a"
            opacity="0.35"
          />
          <path
            d="M20 278 Q110 288 200 278 L202 300 Q110 310 18 300 Z"
            fill="#854d0e"
            opacity="0.28"
          />
          {/* Decorative surface dimples (non-hole texture) */}
          <circle cx="42" cy="40" r="6" fill="#d97706" opacity="0.28" />
          <circle cx="176" cy="142" r="5" fill="#d97706" opacity="0.25" />
          <circle cx="44" cy="272" r="7" fill="#b45309" opacity="0.26" />
          <circle cx="148" cy="290" r="4.5" fill="#b45309" opacity="0.24" />
        </g>

        {/* Realistic 3D inner-rim shading on the 6 cutout holes */}
        {HOLES.map((h, i) => (
          <g key={i}>
            <circle
              cx={h.cx}
              cy={h.cy}
              r={h.r + 1.5}
              fill="none"
              stroke="#92400e"
              strokeWidth="2.5"
              opacity="0.85"
            />
            <circle
              cx={h.cx}
              cy={h.cy}
              r={h.r}
              fill="none"
              stroke="#fef08a"
              strokeWidth="1"
              opacity="0.45"
            />
          </g>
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
