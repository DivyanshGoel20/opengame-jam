import React, { useEffect, useState } from 'react';
import { Camera, Check, ChevronLeft, ChevronRight, Download, Radio } from 'lucide-react';
import { sound } from '../../utils/sound';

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
  pose: 'staring-far' | 'staring-curb' | 'staring-close' | 'turned-qr-1' | 'turned-qr-2';
  qrData?: string;
}

const CAPTURES: CaptureFrame[] = [
  {
    id: 'porch-1',
    filename: 'Porch_1011PM.png',
    title: 'Motion Detected — Street',
    timestamp: 'Dec 14 • 10:11:04 PM',
    pose: 'staring-far',
  },
  {
    id: 'porch-2',
    filename: 'Porch_1016PM.png',
    title: 'Motion Detected — Curb',
    timestamp: 'Dec 14 • 10:16:38 PM',
    pose: 'staring-curb',
  },
  {
    id: 'porch-3',
    filename: 'Porch_1022PM.png',
    title: 'Motion Detected — Walkway',
    timestamp: 'Dec 14 • 10:22:19 PM',
    pose: 'staring-close',
  },
  {
    id: 'porch-4',
    filename: 'Porch_1027PM.png',
    title: 'Motion Detected — Turning',
    timestamp: 'Dec 14 • 10:27:45 PM',
    pose: 'turned-qr-1',
    qrData: 'https://julianvance.design',
  },
  {
    id: 'porch-5',
    filename: 'Porch_1029PM.png',
    title: 'Motion Detected — Leaving',
    timestamp: 'Dec 14 • 10:29:12 PM',
    pose: 'turned-qr-2',
    qrData: 'https://julianvance.design',
  },
];

function buildCaptureSvgString(frame: CaptureFrame): string {
  const isTurned = frame.pose === 'turned-qr-1' || frame.pose === 'turned-qr-2';
  const figureX =
    frame.pose === 'staring-far'
      ? 210
      : frame.pose === 'staring-curb'
      ? 310
      : frame.pose === 'staring-close'
      ? 395
      : frame.pose === 'turned-qr-1'
      ? 370
      : 270;
  const scale =
    frame.pose === 'staring-far'
      ? 0.72
      : frame.pose === 'staring-curb'
      ? 0.88
      : frame.pose === 'staring-close'
      ? 1.05
      : frame.pose === 'turned-qr-1'
      ? 1.02
      : 0.82;

  const qrPatch = isTurned
    ? `
      <g transform="translate(-14, 46)">
        <rect x="0" y="0" width="28" height="28" rx="2" fill="#f8fafc" stroke="#0f172a" stroke-width="1.5"/>
        <rect x="3" y="3" width="7" height="7" fill="#020617"/>
        <rect x="4.5" y="4.5" width="4" height="4" fill="#f8fafc"/>
        <rect x="5.5" y="5.5" width="2" height="2" fill="#020617"/>
        <rect x="18" y="3" width="7" height="7" fill="#020617"/>
        <rect x="19.5" y="4.5" width="4" height="4" fill="#f8fafc"/>
        <rect x="20.5" y="5.5" width="2" height="2" fill="#020617"/>
        <rect x="3" y="18" width="7" height="7" fill="#020617"/>
        <rect x="4.5" y="19.5" width="4" height="4" fill="#f8fafc"/>
        <rect x="5.5" y="20.5" width="2" height="2" fill="#020617"/>
        <rect x="13" y="6" width="3" height="3" fill="#020617"/>
        <rect x="12" y="12" width="4" height="4" fill="#020617"/>
        <rect x="18" y="14" width="3" height="3" fill="#020617"/>
        <rect x="13" y="19" width="4" height="3" fill="#020617"/>
        <rect x="20" y="20" width="4" height="4" fill="#020617"/>
      </g>
    `
    : `
      <!-- Eyes faintly reflecting IR while staring at door -->
      <circle cx="-4" cy="18" r="1.4" fill="#e2e8f0" opacity="0.8"/>
      <circle cx="4" cy="18" r="1.4" fill="#e2e8f0" opacity="0.8"/>
    `;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450">
    <defs>
      <radialGradient id="irGlow" cx="50%" cy="45%" r="65%">
        <stop offset="0%" stop-color="#1e293b"/>
        <stop offset="65%" stop-color="#0b1120"/>
        <stop offset="100%" stop-color="#020617"/>
      </radialGradient>
    </defs>
    <rect width="800" height="450" fill="url(#irGlow)"/>
    <!-- Street & Sidewalk Perspective -->
    <polygon points="0,320 800,295 800,450 0,450" fill="#0f172a"/>
    <line x1="0" y1="320" x2="800" y2="295" stroke="#334155" stroke-width="2"/>
    <line x1="0" y1="365" x2="800" y2="345" stroke="#1e293b" stroke-width="2"/>
    <!-- Distant Streetlight -->
    <line x1="150" y1="95" x2="150" y2="315" stroke="#1e293b" stroke-width="5"/>
    <circle cx="150" cy="95" r="26" fill="#94a3b8" opacity="0.16"/>
    <circle cx="150" cy="95" r="5" fill="#e2e8f0" opacity="0.85"/>
    <!-- Porch Railing Foreground -->
    <rect x="0" y="390" width="800" height="12" fill="#090d16"/>
    <rect x="50" y="402" width="12" height="48" fill="#090d16"/>
    <rect x="260" y="402" width="12" height="48" fill="#090d16"/>
    <rect x="530" y="402" width="12" height="48" fill="#090d16"/>
    <rect x="740" y="402" width="12" height="48" fill="#090d16"/>
    <!-- Man Figure -->
    <g transform="translate(${figureX}, ${315 - 140 * scale}) scale(${scale})">
      <ellipse cx="0" cy="148" rx="28" ry="7" fill="#020617" opacity="0.7"/>
      <!-- Legs -->
      <rect x="-15" y="94" width="12" height="52" rx="4" fill="#090d16"/>
      <rect x="3" y="94" width="12" height="52" rx="4" fill="#090d16"/>
      <!-- Jacket Torso -->
      <path d="M-24 38 C-26 30, 26 30, 24 38 L20 98 L-20 98 Z" fill="#1e293b" stroke="#334155" stroke-width="1.5"/>
      <!-- Hood / Head -->
      <circle cx="0" cy="18" r="16" fill="#111827" stroke="#334155" stroke-width="1.2"/>
      ${qrPatch}
    </g>
    <!-- Scanlines & Camera OSD -->
    <text x="24" y="34" fill="#94a3b8" font-family="monospace" font-size="14">CAM 01 • FRONT PORCH</text>
    <text x="24" y="54" fill="#cbd5e1" font-family="monospace" font-size="13">${frame.timestamp}</text>
  </svg>`;
}

function svgToDataUrl(svg: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const PorchCamApp: React.FC<PorchCamAppProps> = ({ onDownloadCapture }) => {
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
    const svg = buildCaptureSvgString(currentFrame);
    onDownloadCapture({
      id: currentFrame.id,
      filename: currentFrame.filename,
      title: currentFrame.title,
      dateTaken: currentFrame.timestamp,
      imageUrl: svgToDataUrl(svg),
      qrData: currentFrame.qrData,
    });
    setSavedBanner(`Saved to Desktop (${currentFrame.filename})`);
    window.setTimeout(() => setSavedBanner(null), 3000);
  };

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

        <div className="text-[11px] font-mono text-slate-400">FRONT_DOOR_CAM_01</div>
      </div>

      {/* Main Content */}
      {tab === 'live' ? (
        <div className="flex-1 p-4 sm:p-6 flex items-center justify-center bg-[#090b10] overflow-hidden">
          <div className="relative w-full max-w-4xl aspect-video rounded-xl overflow-hidden border border-white/15 bg-[#050811] shadow-2xl">
            {/* Live Porch & Street View */}
            <svg viewBox="0 0 800 450" className="w-full h-full block">
              <defs>
                <radialGradient id="liveGlow" cx="50%" cy="45%" r="65%">
                  <stop offset="0%" stopColor="#1e293b" />
                  <stop offset="65%" stopColor="#0b1120" />
                  <stop offset="100%" stopColor="#020617" />
                </radialGradient>
              </defs>
              <rect width="800" height="450" fill="url(#liveGlow)" />
              <polygon points="0,320 800,295 800,450 0,450" fill="#0f172a" />
              <line x1="0" y1="320" x2="800" y2="295" stroke="#334155" strokeWidth="2" />
              <line x1="150" y1="95" x2="150" y2="315" stroke="#1e293b" strokeWidth="5" />
              <circle cx="150" cy="95" r="28" fill="#94a3b8" opacity="0.18" />
              <circle cx="150" cy="95" r="5" fill="#e2e8f0" opacity="0.9" />
              <rect x="0" y="390" width="800" height="12" fill="#090d16" />
              <rect x="50" y="402" width="12" height="48" fill="#090d16" />
              <rect x="260" y="402" width="12" height="48" fill="#090d16" />
              <rect x="530" y="402" width="12" height="48" fill="#090d16" />
              <rect x="740" y="402" width="12" height="48" fill="#090d16" />
            </svg>

            {/* Scanlines overlay */}
            <div
              className="absolute inset-0 pointer-events-none opacity-15"
              style={{
                backgroundImage:
                  'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,255,255,0.15) 2px, rgba(255,255,255,0.15) 3px)',
              }}
            />

            {/* Live HUD */}
            <div className="absolute top-4 left-4 flex items-center gap-2 px-3 py-1 rounded bg-black/65 border border-white/10 font-mono text-xs">
              <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
              <span className="text-white font-semibold">LIVE</span>
              <span className="text-slate-400">• Front Door &amp; Oak St</span>
            </div>

            <div className="absolute bottom-4 left-4 px-3 py-1 rounded bg-black/65 font-mono text-xs text-slate-300">
              {now.toLocaleDateString()} • {now.toLocaleTimeString()}
            </div>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col min-h-0 bg-[#090b10]">
          {/* Photo Viewer */}
          <div className="flex-1 p-4 sm:p-6 flex items-center justify-center overflow-hidden relative">
            <div className="relative w-full max-w-4xl aspect-video rounded-xl overflow-hidden border border-white/15 bg-[#050811] shadow-2xl">
              <img
                src={svgToDataUrl(buildCaptureSvgString(currentFrame))}
                alt={currentFrame.title}
                className="w-full h-full object-contain"
              />
            </div>

            {savedBanner && (
              <div className="absolute top-6 right-8 flex items-center gap-2 px-3.5 py-2 rounded-lg bg-emerald-600/95 text-white text-xs font-semibold shadow-xl animate-toast-in">
                <Check className="w-4 h-4" />
                <span>{savedBanner}</span>
              </div>
            )}
          </div>

          {/* Scrub Bar + Download */}
          <div className="px-5 py-3.5 bg-[#191c24] border-t border-white/10 space-y-3 shrink-0">
            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="text-xs font-semibold text-white">{currentFrame.title}</div>
                <div className="text-[11px] text-slate-400 font-mono">{currentFrame.timestamp}</div>
              </div>

              <button
                type="button"
                onClick={handleDownload}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0078d4] hover:bg-[#106ebe] text-xs font-semibold text-white transition-colors cursor-default"
              >
                <Download className="w-3.5 h-3.5" />
                Download
              </button>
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
