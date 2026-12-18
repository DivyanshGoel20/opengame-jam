import React, { useEffect, useState } from 'react';
import {
  BatteryCharging,
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  Lock,
  Radio,
  Wifi,
} from 'lucide-react';
import { sound } from '../../utils/sound';
import { fnv1aHex } from '../../utils/hash';

export interface PorchCapturePayload {
  id: string;
  filename: string;
  title: string;
  dateTaken: string;
  imageUrl: string;
  qrData?: string;
}

interface PorchCamAppProps {
  onDownloadCapture: (capture: PorchCapturePayload) => void;
}

interface CaptureFrame {
  id: string;
  filename: string;
  title: string;
  timestamp: string;
  imageUrl: string;
  qrData?: string;
}

const CAPTURES: CaptureFrame[] = [
  {
    id: 'porch-1',
    filename: 'Porch_1011PM.jpg',
    title: 'Motion Detected — Sidewalk',
    timestamp: 'Dec 14 • 10:11:04 PM',
    imageUrl: './porch/frame1.webp',
  },
  {
    id: 'porch-2',
    filename: 'Porch_1016PM.jpg',
    title: 'Motion Detected — Curb',
    timestamp: 'Dec 14 • 10:16:38 PM',
    imageUrl: './porch/frame2.webp',
  },
  {
    id: 'porch-3',
    filename: 'Porch_1022PM.jpg',
    title: 'Motion Detected — Walkway',
    timestamp: 'Dec 14 • 10:22:19 PM',
    imageUrl: './porch/frame3.webp',
  },
  {
    id: 'porch-4',
    filename: 'Porch_1027PM.jpg',
    title: 'Motion Detected — Leaving',
    timestamp: 'Dec 14 • 10:27:45 PM',
    imageUrl: './porch/frame4.webp',
    qrData: 'https://julianvance.design',
  },
];

export const PorchCamApp: React.FC<PorchCamAppProps> = ({ onDownloadCapture }) => {
  const [unlocked, setUnlocked] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [passwordError, setPasswordError] = useState(false);
  const [tab, setTab] = useState<'live' | 'photos'>('live');
  const [frameIndex, setFrameIndex] = useState(0);
  const [now, setNow] = useState(() => new Date());
  const [savedBanner, setSavedBanner] = useState<string | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const currentFrame = CAPTURES[frameIndex];

  const handleDownload = () => {
    sound.playUnlock();
    onDownloadCapture({
      id: currentFrame.id,
      filename: currentFrame.filename,
      title: currentFrame.title,
      dateTaken: currentFrame.timestamp,
      imageUrl: currentFrame.imageUrl,
      qrData: currentFrame.qrData,
    });
    setSavedBanner(`Saved to Desktop (${currentFrame.filename})`);
    window.setTimeout(() => setSavedBanner(null), 3000);
  };

  const handleUnlockSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (fnv1aHex(passwordInput.trim().toUpperCase()) === '45c69f4') {
      sound.playUnlock();
      setPasswordError(false);
      setUnlocked(true);
    } else {
      sound.playClick();
      setPasswordError(true);
    }
  };

  if (!unlocked) {
    return (
      <div className="flex flex-col items-center justify-center h-full bg-[#0c0e14] text-slate-200 p-6 select-none">
        <form
          onSubmit={handleUnlockSubmit}
          className="w-full max-w-xs rounded-xl bg-[#161922] border border-white/15 p-6 shadow-2xl space-y-4 text-center"
        >
          <div className="w-12 h-12 rounded-full bg-sky-500/15 border border-sky-400/30 flex items-center justify-center mx-auto">
            <Lock className="w-5 h-5 text-sky-400" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-white">PorchView</h2>
            <p className="text-xs text-slate-400 mt-1">
              Enter password to access camera feed
            </p>
          </div>
          <input
            type="password"
            value={passwordInput}
            onChange={(e) => {
              setPasswordInput(e.target.value);
              if (passwordError) setPasswordError(false);
            }}
            placeholder="Password"
            autoFocus
            className="w-full px-3.5 py-2 rounded-lg bg-[#0d1017] border border-white/15 text-center font-mono text-sm tracking-widest text-white placeholder-slate-500 focus:outline-none focus:border-sky-400"
          />
          {passwordError && (
            <div className="text-xs text-rose-400">Incorrect password</div>
          )}
          <button
            type="submit"
            className="w-full py-2 rounded-lg bg-[#0078d4] hover:bg-[#106ebe] text-xs font-semibold text-white transition-colors cursor-pointer"
          >
            Unlock
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-[#111318] text-slate-200 select-none">
      {/* Top Tabs */}
      <div className="h-11 px-4 bg-[#191c24] border-b border-white/10 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              setTab('live');
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-default ${
              tab === 'live'
                ? 'bg-sky-500/20 text-sky-300 border border-sky-400/30'
                : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
            }`}
          >
            <Radio className="w-3.5 h-3.5 text-rose-400" />
            Live Camera
          </button>

          <button
            type="button"
            onClick={() => {
              sound.playClick();
              setTab('photos');
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-default ${
              tab === 'photos'
                ? 'bg-sky-500/20 text-sky-300 border border-sky-400/30'
                : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
            }`}
          >
            <Camera className="w-3.5 h-3.5" />
            Photos ({CAPTURES.length})
          </button>
        </div>

        <div className="flex items-center gap-3 text-[11px] font-mono text-slate-400">
          <span className="hidden sm:inline-flex items-center gap-1 text-emerald-400/90">
            <Wifi className="w-3 h-3" /> HD IR
          </span>
          <span className="hidden sm:inline-flex items-center gap-1">
            <BatteryCharging className="w-3.5 h-3.5 text-slate-300" /> 94%
          </span>
          <span>FRONT_DOOR_CAM_01</span>
        </div>
      </div>

      {/* Main Content */}
      {tab === 'live' ? (
        <div className="flex-1 p-4 sm:p-6 flex items-center justify-center bg-[#090b10] overflow-hidden">
          <div className="relative w-full max-w-4xl aspect-video rounded-xl overflow-hidden border border-white/15 bg-black shadow-2xl">
            <img
              src="./porch/live.webp"
              alt="Live front porch camera"
              className="w-full h-full object-cover brightness-95 contrast-105"
            />

            {/* Subtle IR Vignette & Scanlines */}
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  'radial-gradient(circle at 50% 50%, transparent 55%, rgba(0,0,0,0.55) 100%)',
              }}
            />
            <div
              className="absolute inset-0 pointer-events-none opacity-[0.07]"
              style={{
                backgroundImage:
                  'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,255,255,0.3) 2px, rgba(255,255,255,0.3) 3px)',
              }}
            />

            {/* Live HUD */}
            <div className="absolute top-3.5 left-3.5 flex items-center gap-2 px-3 py-1 rounded-md bg-black/70 backdrop-blur-sm border border-white/15 font-mono text-xs">
              <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
              <span className="text-white font-semibold tracking-wide">LIVE</span>
              <span className="text-slate-300">• Front Porch</span>
            </div>

            <div className="absolute top-3.5 right-3.5 px-2.5 py-1 rounded-md bg-black/65 backdrop-blur-sm border border-white/10 font-mono text-[11px] text-slate-300">
              1080p • NIGHT VISION
            </div>

            <div className="absolute bottom-3.5 left-3.5 px-3 py-1 rounded-md bg-black/70 backdrop-blur-sm border border-white/10 font-mono text-xs text-slate-200">
              {now.toLocaleDateString()} • {now.toLocaleTimeString()}
            </div>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col min-h-0 bg-[#090b10]">
          {/* Photo Viewer */}
          <div className="flex-1 p-3 sm:p-5 flex items-center justify-center overflow-hidden relative">
            <div className="relative w-full max-w-4xl aspect-video rounded-xl overflow-hidden border border-white/15 bg-black shadow-2xl">
              <img
                src={currentFrame.imageUrl}
                alt={currentFrame.title}
                className="w-full h-full object-cover"
              />

              {/* Subtle Vignette */}
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    'radial-gradient(circle at 50% 50%, transparent 60%, rgba(0,0,0,0.45) 100%)',
                }}
              />

              {/* OSD Timestamp */}
              <div className="absolute top-3 left-3 flex items-center gap-2 px-2.5 py-1 rounded bg-black/70 backdrop-blur-sm border border-white/10 font-mono text-[11px] text-amber-300">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                MOTION CAPTURE
              </div>
              <div className="absolute bottom-3 left-3 px-2.5 py-1 rounded bg-black/70 backdrop-blur-sm border border-white/10 font-mono text-[11px] text-slate-200">
                CAM 01 • {currentFrame.timestamp}
              </div>
            </div>

            {savedBanner && (
              <div className="absolute top-6 right-8 flex items-center gap-2 px-3.5 py-2 rounded-lg bg-emerald-600/95 text-white text-xs font-semibold shadow-xl animate-toast-in">
                <Check className="w-4 h-4" />
                <span>{savedBanner}</span>
              </div>
            )}
          </div>

          {/* Thumbnail Strip + Scrub Bar + Download */}
          <div className="px-4 sm:px-5 py-3 bg-[#191c24] border-t border-white/10 space-y-2.5 shrink-0">
            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="text-xs font-semibold text-white">{currentFrame.title}</div>
                <div className="text-[11px] text-slate-400 font-mono">
                  {currentFrame.timestamp} • {currentFrame.filename}
                </div>
              </div>

              <button
                type="button"
                onClick={handleDownload}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0078d4] hover:bg-[#106ebe] text-xs font-semibold text-white transition-colors cursor-default shrink-0"
              >
                <Download className="w-3.5 h-3.5" />
                Download
              </button>
            </div>

            {/* Thumbnail Strip */}
            <div className="grid grid-cols-4 gap-2">
              {CAPTURES.map((cap, idx) => (
                <button
                  key={cap.id}
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setFrameIndex(idx);
                  }}
                  className={`relative aspect-video rounded-md overflow-hidden border transition-all cursor-default ${
                    idx === frameIndex
                      ? 'border-sky-400 ring-2 ring-sky-400/35'
                      : 'border-white/10 opacity-65 hover:opacity-100'
                  }`}
                >
                  <img
                    src={cap.imageUrl}
                    alt={cap.title}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute bottom-1 right-1 px-1 py-0.5 rounded bg-black/75 font-mono text-[9px] text-slate-200">
                    #{idx + 1}
                  </span>
                </button>
              ))}
            </div>

            {/* Scrubber */}
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  setFrameIndex((i) => Math.max(0, i - 1));
                }}
                disabled={frameIndex === 0}
                className="p-1.5 rounded bg-white/10 hover:bg-white/15 disabled:opacity-35 cursor-default"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <input
                type="range"
                min={0}
                max={CAPTURES.length - 1}
                value={frameIndex}
                onChange={(e) => {
                  sound.playClick();
                  setFrameIndex(Number(e.target.value));
                }}
                className="flex-1 accent-sky-400 cursor-pointer"
              />

              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  setFrameIndex((i) => Math.min(CAPTURES.length - 1, i + 1));
                }}
                disabled={frameIndex === CAPTURES.length - 1}
                className="p-1.5 rounded bg-white/10 hover:bg-white/15 disabled:opacity-35 cursor-default"
              >
                <ChevronRight className="w-4 h-4" />
              </button>

              <span className="text-xs font-mono text-slate-400 w-10 text-right">
                {frameIndex + 1}/{CAPTURES.length}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
