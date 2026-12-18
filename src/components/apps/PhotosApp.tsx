import React, { useState } from 'react';
import { Calendar, Camera, MapPin } from 'lucide-react';
import { INITIAL_PHOTOS } from '../../data/caseData';
import type { PorchCapturePayload } from './PorchCamApp';
import { sound } from '../../utils/sound';

interface PhotosAppProps {
  initialPhotoId?: string;
  downloadedCaptures?: PorchCapturePayload[];
}

export const PhotosApp: React.FC<PhotosAppProps> = ({
  initialPhotoId,
  downloadedCaptures = [],
}) => {
  const allPhotos = [
    ...INITIAL_PHOTOS,
    ...downloadedCaptures.map((cap) => ({
      id: cap.id,
      title: cap.title,
      filename: cap.filename,
      dateTaken: cap.dateTaken,
      location: 'Front Porch',
      device: 'PorchCam',
      resolution: '800 × 450',
      imageUrl: cap.imageUrl,
      qrData: cap.qrData,
      sceneLabel: cap.title,
      accentColor: '#38bdf8',
    })),
  ];

  const [selectedId, setSelectedId] = useState<string>(
    initialPhotoId || allPhotos[0].id
  );

  const photo = allPhotos.find((p) => p.id === selectedId) || allPhotos[0];

  return (
    <div className="flex h-full text-slate-200 bg-[#191919]">
      {/* Left Gallery Strip */}
      <div className="w-44 shrink-0 border-r border-white/10 bg-[#202020] p-2.5 overflow-y-auto space-y-2">
        <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 px-1">
          Photos ({allPhotos.length})
        </div>
        {allPhotos.map((item) => {
          const active = item.id === photo.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                sound.playClick();
                setSelectedId(item.id);
              }}
              className={`w-full rounded-lg p-2 text-left transition-all cursor-default border ${
                active
                  ? 'bg-white/12 border-white/25'
                  : 'bg-white/5 border-transparent hover:bg-white/10'
              }`}
            >
              <div
                className="h-16 rounded-md mb-1.5 flex items-center justify-center text-[10px] text-white/70 font-mono overflow-hidden"
                style={{
                  background: `linear-gradient(135deg, ${item.accentColor}33, #020617)`,
                }}
              >
                {item.imageUrl ? (
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  item.filename.slice(0, 8)
                )}
              </div>
              <div className="text-xs font-medium text-white truncate">{item.title}</div>
              <div className="text-[10px] text-slate-400 truncate">{item.dateTaken}</div>
            </button>
          );
        })}
      </div>

      {/* Main Viewport + Clean Details Below */}
      <div className="flex-1 flex flex-col min-w-0 bg-[#121212]">
        <div className="flex-1 flex items-center justify-center p-4 sm:p-8 overflow-hidden">
          <div
            className={`relative w-full h-full max-w-4xl max-h-[72vh] aspect-video rounded-xl border border-white/15 overflow-hidden shadow-2xl flex flex-col items-center justify-center ${
              photo.imageUrl ? 'p-0' : 'p-6'
            }`}
            style={{
              background: `radial-gradient(circle at 30% 30%, ${photo.accentColor}26, #020617 75%)`,
            }}
          >
            {photo.imageUrl ? (
              <img
                src={photo.imageUrl}
                alt={photo.title}
                className="w-full h-full object-contain"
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
          </div>
        </div>

        {/* Clean Photo Info Strip */}
        <div className="px-6 py-3 border-t border-white/10 bg-[#1c1c1c] flex flex-wrap items-center justify-between gap-4 text-xs text-slate-300 shrink-0">
          <div className="font-medium text-white">{photo.filename}</div>
          <div className="flex flex-wrap items-center gap-5 text-slate-400">
            <span className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-slate-500" />
              {photo.dateTaken}
            </span>
            <span className="flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-slate-500" />
              {photo.location}
            </span>
            <span>{photo.resolution}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
