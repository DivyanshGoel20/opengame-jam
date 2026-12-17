import React, { useEffect, useRef, useState } from 'react';
import { Eraser, Paintbrush, Trash2 } from 'lucide-react';
import { sound } from '../../utils/sound';

const PALETTE = [
  '#000000',
  '#ffffff',
  '#ef4444',
  '#f97316',
  '#facc15',
  '#22c55e',
  '#0ea5e9',
  '#6366f1',
  '#ec4899',
];

export const PaintApp: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const [tool, setTool] = useState<'brush' | 'eraser'>('brush');
  const [color, setColor] = useState('#0ea5e9');
  const [size, setSize] = useState(5);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }, []);

  useEffect(() => {
    const stopDrawing = () => {
      drawingRef.current = false;
    };
    window.addEventListener('pointerup', stopDrawing);
    return () => window.removeEventListener('pointerup', stopDrawing);
  }, []);

  const getPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    drawingRef.current = true;
    const { x, y } = getPos(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const handlePointerEnter = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const { x, y } = getPos(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const { x, y } = getPos(e);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = tool === 'eraser' ? size * 2.5 : size;
    ctx.strokeStyle = tool === 'eraser' ? '#ffffff' : color;
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const handleClear = () => {
    sound.playClick();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  };

  return (
    <div className="flex flex-col h-full bg-[#1f1f1f] text-slate-200 select-none">
      {/* Ribbon Toolbar */}
      <div className="px-3 py-2 bg-[#252525] border-b border-white/10 flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              setTool('brush');
            }}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs cursor-default ${
              tool === 'brush' ? 'bg-[#0078d4] text-white' : 'hover:bg-white/10 text-slate-300'
            }`}
          >
            <Paintbrush className="w-3.5 h-3.5" />
            Brush
          </button>
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              setTool('eraser');
            }}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs cursor-default ${
              tool === 'eraser' ? 'bg-[#0078d4] text-white' : 'hover:bg-white/10 text-slate-300'
            }`}
          >
            <Eraser className="w-3.5 h-3.5" />
            Eraser
          </button>

          <div className="flex items-center gap-1.5 ml-3 text-xs text-slate-300">
            <span>Size</span>
            <input
              type="range"
              min={2}
              max={24}
              value={size}
              onChange={(e) => setSize(Number(e.target.value))}
              className="w-20 accent-[#60cdff] cursor-pointer"
            />
          </div>
        </div>

        {/* Color Swatches + Clear */}
        <div className="flex items-center gap-1.5">
          {PALETTE.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => {
                sound.playClick();
                setColor(c);
                setTool('brush');
              }}
              style={{ backgroundColor: c }}
              className={`w-5 h-5 rounded-full border transition-transform cursor-default ${
                color === c && tool === 'brush'
                  ? 'border-sky-400 scale-115 ring-2 ring-sky-400/40'
                  : 'border-white/30'
              }`}
            />
          ))}
          <button
            type="button"
            onClick={handleClear}
            className="ml-2 p-1.5 rounded-md hover:bg-white/10 text-slate-300 cursor-default"
            title="Clear Canvas"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Canvas */}
      <div className="flex-1 overflow-auto p-4 sm:p-6 flex items-center justify-center bg-[#181818]">
        <canvas
          ref={canvasRef}
          width={800}
          height={480}
          onPointerDown={handlePointerDown}
          onPointerEnter={handlePointerEnter}
          onPointerMove={handlePointerMove}
          className="max-w-full max-h-full bg-white rounded-sm shadow-2xl cursor-crosshair touch-none"
        />
      </div>
    </div>
  );
};
