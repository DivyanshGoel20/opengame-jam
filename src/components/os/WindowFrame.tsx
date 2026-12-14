import React, { useRef } from 'react';
import { Minus, Square, Copy, X } from 'lucide-react';
import type { WindowState } from '../../types/os';
import { sound } from '../../utils/sound';

interface WindowFrameProps {
  win: WindowState;
  isActive: boolean;
  icon: React.ReactNode;
  onFocus: () => void;
  onClose: () => void;
  onMinimize: () => void;
  onMaximizeToggle: () => void;
  onMove: (x: number, y: number) => void;
  onResize: (width: number, height: number) => void;
  children: React.ReactNode;
}

export const WindowFrame: React.FC<WindowFrameProps> = ({
  win,
  isActive,
  icon,
  onFocus,
  onClose,
  onMinimize,
  onMaximizeToggle,
  onMove,
  onResize,
  children,
}) => {
  const dragState = useRef<{
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  } | null>(null);

  const resizeState = useRef<{
    startX: number;
    startY: number;
    origW: number;
    origH: number;
  } | null>(null);

  if (win.isMinimized) return null;

  const handleTitleMouseDown = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('button')) return;
    onFocus();
    if (win.isMaximized) return;

    dragState.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: win.x,
      origY: win.y,
    };

    const handleMouseMove = (ev: MouseEvent) => {
      if (!dragState.current) return;
      const dx = ev.clientX - dragState.current.startX;
      const dy = ev.clientY - dragState.current.startY;
      const nextX = Math.max(-win.width + 120, Math.min(window.innerWidth - 120, dragState.current.origX + dx));
      const nextY = Math.max(0, Math.min(window.innerHeight - 90, dragState.current.origY + dy));
      onMove(nextX, nextY);
    };

    const handleMouseUp = () => {
      dragState.current = null;
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
  };

  const handleResizeMouseDown = (e: React.MouseEvent) => {
    e.stopPropagation();
    onFocus();
    if (win.isMaximized) return;

    resizeState.current = {
      startX: e.clientX,
      startY: e.clientY,
      origW: win.width,
      origH: win.height,
    };

    const handleMouseMove = (ev: MouseEvent) => {
      if (!resizeState.current) return;
      const dx = ev.clientX - resizeState.current.startX;
      const dy = ev.clientY - resizeState.current.startY;
      onResize(
        Math.max(380, resizeState.current.origW + dx),
        Math.max(280, resizeState.current.origH + dy)
      );
    };

    const handleMouseUp = () => {
      resizeState.current = null;
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
  };

  const style: React.CSSProperties = win.isMaximized
    ? {
        top: 0,
        left: 0,
        width: '100%',
        height: 'calc(100% - 48px)',
        zIndex: win.zIndex,
      }
    : {
        top: win.y,
        left: win.x,
        width: win.width,
        height: win.height,
        zIndex: win.zIndex,
      };

  return (
    <div
      style={style}
      onMouseDown={onFocus}
      className={`fixed flex flex-col overflow-hidden animate-window-open transition-shadow ${
        win.isMaximized ? 'rounded-none' : 'rounded-xl'
      } bg-slate-900/90 backdrop-blur-2xl border ${
        isActive
          ? 'border-white/25 shadow-[0_24px_64px_rgba(0,0,0,0.65)]'
          : 'border-white/10 shadow-[0_12px_32px_rgba(0,0,0,0.45)]'
      }`}
    >
      {/* Titlebar */}
      <div
        onMouseDown={handleTitleMouseDown}
        onDoubleClick={onMaximizeToggle}
        className={`h-9 px-3 flex items-center justify-between shrink-0 border-b border-white/10 ${
          isActive ? 'bg-slate-800/80' : 'bg-slate-900/70'
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          <span className="shrink-0">{icon}</span>
          <span className="text-xs font-medium text-slate-200 truncate">{win.title}</span>
        </div>

        <div className="flex items-center -mr-1.5">
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onMinimize();
            }}
            className="w-9 h-7 flex items-center justify-center rounded hover:bg-white/10 text-slate-300 transition-colors cursor-pointer"
            title="Minimize"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onMaximizeToggle();
            }}
            className="w-9 h-7 flex items-center justify-center rounded hover:bg-white/10 text-slate-300 transition-colors cursor-pointer"
            title={win.isMaximized ? 'Restore' : 'Maximize'}
          >
            {win.isMaximized ? <Copy className="w-3 h-3" /> : <Square className="w-3 h-3" />}
          </button>
          <button
            type="button"
            onClick={() => {
              sound.playWindowClose();
              onClose();
            }}
            className="w-9 h-7 flex items-center justify-center rounded hover:bg-rose-600 text-slate-300 hover:text-white transition-colors cursor-pointer"
            title="Close"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 min-h-0 overflow-hidden bg-slate-950/60">{children}</div>

      {/* Resize handle */}
      {!win.isMaximized && (
        <div
          onMouseDown={handleResizeMouseDown}
          className="absolute bottom-0 right-0 w-3.5 h-3.5 cursor-nwse-resize z-20"
          title="Resize"
        />
      )}
    </div>
  );
};
