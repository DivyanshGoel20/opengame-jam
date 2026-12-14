import React, { useState } from 'react';
import { Calendar, Camera, Info, MapPin, RotateCcw, Sliders } from 'lucide-react';
import { INITIAL_PHOTOS } from '../../data/caseData';
import { sound } from '../../utils/sound';

interface PhotosAppProps {
  initialPhotoId?: string;
}

export const PhotosApp: React.FC<PhotosAppProps> = ({ initialPhotoId }) => {
  const [selectedId, setSelectedId] = useState<string>(
    initialPhotoId || INITIAL_PHOTOS[0].id
  );
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [invert, setInvert] = useState(false);

  const photo = INITIAL_PHOTOS.find((p) => p.id === selectedId) || INITIAL_PHOTOS[0];

  const resetFilters = () => {
    sound.playClick();
    setBrightness(100);
    setContrast(100);
    setInvert(false);
  };

  // Reveal hidden clue when brightness or contrast is cranked up
  const clueOpacity = photo.hiddenClueText
    ? Math.max(0, Math.min(1, (brightness - 135) / 70 + (contrast - 140) / 120))
    : 0;

  return (
    <div className="flex h-full text-slate-200">
      {/* Left Gallery Strip */}
      <div className="w-44 shrink-0 border-r border-white/10 bg-slate-900/60 p-2.5 overflow-y-auto space-y-2">
        <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 px-1">
          Camera Roll ({INITIAL_PHOTOS.length})
        </div>
        {INITIAL_PHOTOS.map((item) => {
          const active = item.id === photo.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                sound.playClick();
                setSelectedId(item.id);
              }}
              className={`w-full rounded-lg p-2 text-left transition-all cursor-pointer border ${
                active
                  ? 'bg-sky-500/20 border-sky-400/50'
                  : 'bg-white/5 border-transparent hover:bg-white/10'
              }`}
            >
              <div
                className="h-16 rounded-md mb-1.5 flex items-center justify-center text-[10px] text-white/70 font-mono"
                style={{
                  background: `linear-gradient(135deg, ${item.accentColor}33, #020617)`,
                }}
              >
                {item.filename.slice(0, 8)}
              </div>
              <div className="text-xs font-medium text-white truncate">{item.title}</div>
              <div className="text-[10px] text-slate-400 truncate">{item.dateTaken}</div>
            </button>
          );
        })}
      </div>

      {/* Main Viewport */}
      <div className="flex-1 flex flex-col min-w-0 bg-black/50">
        <div className="flex-1 flex items-center justify-center p-6 overflow-hidden">
          <div
            className="relative w-full max-w-lg aspect-video rounded-xl border border-white/15 overflow-hidden shadow-2xl flex flex-col items-center justify-center p-6 transition-all"
            style={{
              background: `radial-gradient(circle at 30% 30%, ${photo.accentColor}26, #020617 75%)`,
              filter: `brightness(${brightness}%) contrast(${contrast}%) ${
                invert ? 'invert(1)' : ''
              }`,
            }}
          >
            {photo.imageUrl ? (
              <img
                src={photo.imageUrl}
                alt={photo.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <>
                <Camera className="w-10 h-10 text-white/25 mb-2" />
                <div className="text-sm font-medium text-white/80 text-center">
                  {photo.sceneLabel}
                </div>
                <div className="text-[11px] text-white/40 mt-1 font-mono">{photo.filename}</div>
              </>
            )}

            {/* Hidden forensic text revealed when brightness/contrast boosted */}
            {photo.hiddenClueText && (
              <div
                style={{ opacity: clueOpacity }}
                className="absolute bottom-4 right-4 px-3 py-1.5 rounded bg-black/70 border border-amber-400/50 text-amber-300 font-mono text-sm font-bold tracking-wider pointer-events-none"
              >
                {photo.hiddenClueText}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Forensics & EXIF Sidebar */}
      <div className="w-64 shrink-0 border-l border-white/10 bg-slate-900/70 p-4 overflow-y-auto space-y-5">
        <div>
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-white flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5 text-sky-400" />
              Image Forensics
            </span>
            <button
              type="button"
              onClick={resetFilters}
              className="text-[11px] text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" /> Reset
            </button>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <div className="flex justify-between text-slate-400 mb-1">
                <span>Brightness</span>
                <span>{brightness}%</span>
              </div>
              <input
                type="range"
                min={50}
                max={260}
                value={brightness}
                onChange={(e) => setBrightness(Number(e.target.value))}
                className="w-full accent-sky-400 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-slate-400 mb-1">
                <span>Contrast</span>
                <span>{contrast}%</span>
              </div>
              <input
                type="range"
                min={50}
                max={260}
                value={contrast}
                onChange={(e) => setContrast(Number(e.target.value))}
                className="w-full accent-sky-400 cursor-pointer"
              />
            </div>

            <label className="flex items-center justify-between pt-1 cursor-pointer">
              <span className="text-slate-300">Invert Colors</span>
              <input
                type="checkbox"
                checked={invert}
                onChange={(e) => setInvert(e.target.checked)}
                className="accent-sky-400"
              />
            </label>
          </div>
        </div>

        <div className="border-t border-white/10 pt-4 space-y-2.5 text-xs">
          <div className="font-semibold text-white flex items-center gap-1.5">
            <Info className="w-3.5 h-3.5 text-sky-400" />
            EXIF Metadata
          </div>
          <div className="flex items-start gap-2 text-slate-300">
            <Calendar className="w-3.5 h-3.5 text-slate-500 mt-0.5 shrink-0" />
            <span>{photo.dateTaken}</span>
          </div>
          <div className="flex items-start gap-2 text-slate-300">
            <MapPin className="w-3.5 h-3.5 text-slate-500 mt-0.5 shrink-0" />
            <span>{photo.location}</span>
          </div>
          <div className="text-[11px] text-slate-400 pt-1 space-y-1">
            <div>Device: {photo.device}</div>
            <div>Resolution: {photo.resolution}</div>
          </div>
        </div>
      </div>
    </div>
  );
};
