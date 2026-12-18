import React from 'react';

export const RecycleBinIcon: React.FC<{ className?: string }> = ({ className = 'w-8 h-8' }) => (
  <svg viewBox="0 0 48 48" className={className}>
    <defs>
      <linearGradient id="binBody" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#e2e8f0" />
        <stop offset="100%" stopColor="#64748b" />
      </linearGradient>
    </defs>
    <rect x="12" y="13" width="24" height="29" rx="3" fill="url(#binBody)" opacity="0.9" />
    <path d="M10 11h28l-2 4H12l-2-4Z" fill="#cbd5e1" />
    <path d="M18 8h12v3H18z" fill="#94a3b8" />
    <path d="M19 20v16M24 20v16M29 20v16" stroke="#334155" strokeWidth="2" strokeLinecap="round" opacity="0.6" />
  </svg>
);

export const ExplorerIcon: React.FC<{ className?: string }> = ({ className = 'w-8 h-8' }) => (
  <svg viewBox="0 0 48 48" className={className}>
    <defs>
      <linearGradient id="expFront" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#fcd34d" />
        <stop offset="100%" stopColor="#d97706" />
      </linearGradient>
    </defs>
    <path d="M5 12a4 4 0 0 1 4-4h10l4 4h16a4 4 0 0 1 4 4v4H5v-8Z" fill="#f59e0b" />
    <rect x="5" y="15" width="38" height="24" rx="4" fill="url(#expFront)" />
    <rect x="16" y="29" width="16" height="10" rx="2" fill="#0284c7" />
    <rect x="20" y="32" width="8" height="4" rx="1" fill="#e0f2fe" />
  </svg>
);

export const BrowserIcon: React.FC<{ className?: string }> = ({ className = 'w-8 h-8' }) => (
  <svg viewBox="0 0 48 48" className={className}>
    <defs>
      <radialGradient id="globeGrad" cx="35%" cy="30%" r="70%">
        <stop offset="0%" stopColor="#7dd3fc" />
        <stop offset="55%" stopColor="#0284c7" />
        <stop offset="100%" stopColor="#0369a1" />
      </radialGradient>
    </defs>
    <circle cx="24" cy="24" r="18" fill="url(#globeGrad)" stroke="#bae6fd" strokeWidth="1.2" />
    <ellipse cx="24" cy="24" rx="9" ry="18" fill="none" stroke="#e0f2fe" strokeWidth="1.8" opacity="0.9" />
    <path d="M6 24h36M8.5 16h31M8.5 32h31" stroke="#e0f2fe" strokeWidth="1.8" opacity="0.85" />
  </svg>
);

export const PhotosIcon: React.FC<{ className?: string }> = ({ className = 'w-8 h-8' }) => (
  <svg viewBox="0 0 48 48" className={className}>
    <defs>
      <linearGradient id="phBg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#38bdf8" />
        <stop offset="100%" stopColor="#6366f1" />
      </linearGradient>
    </defs>
    <rect x="6" y="8" width="36" height="32" rx="6" fill="url(#phBg)" />
    <circle cx="31" cy="17" r="4" fill="#fde047" />
    <path d="M6 34l11-11 8 8 5-5 12 10v4H6v-6Z" fill="#0f172a" opacity="0.35" />
    <path d="M6 36l11-11 8 8 5-5 12 8v4H6v-4Z" fill="#bae6fd" />
  </svg>
);

export const NotepadIcon: React.FC<{ className?: string }> = ({ className = 'w-8 h-8' }) => (
  <svg viewBox="0 0 48 48" className={className}>
    <rect x="9" y="8" width="30" height="34" rx="4" fill="#e2e8f0" />
    <rect x="9" y="8" width="30" height="9" rx="4" fill="#0284c7" />
    <path d="M15 23h18M15 29h18M15 35h12" stroke="#64748b" strokeWidth="2.5" strokeLinecap="round" />
    <circle cx="15" cy="12.5" r="1.5" fill="#bae6fd" />
    <circle cx="24" cy="12.5" r="1.5" fill="#bae6fd" />
    <circle cx="33" cy="12.5" r="1.5" fill="#bae6fd" />
  </svg>
);

export const MessagesIcon: React.FC<{ className?: string }> = ({ className = 'w-8 h-8' }) => (
  <svg viewBox="0 0 48 48" className={className}>
    <defs>
      <linearGradient id="msgBg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#60a5fa" />
        <stop offset="100%" stopColor="#2563eb" />
      </linearGradient>
    </defs>
    <path d="M24 7C13.5 7 5 14 5 22.8c0 4.6 2.3 8.8 6 11.7L9 41l7.4-3.6c2.4.7 4.9 1.1 7.6 1.1 10.5 0 19-7 19-15.7S34.5 7 24 7Z" fill="url(#msgBg)" />
    <circle cx="17" cy="23" r="2.2" fill="#ffffff" />
    <circle cx="24" cy="23" r="2.2" fill="#ffffff" />
    <circle cx="31" cy="23" r="2.2" fill="#ffffff" />
  </svg>
);

export const DiaryIcon: React.FC<{ className?: string }> = ({ className = 'w-8 h-8' }) => (
  <svg viewBox="0 0 48 48" className={className}>
    <defs>
      <linearGradient id="diaryCov" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#fb7185" />
        <stop offset="100%" stopColor="#be123c" />
      </linearGradient>
    </defs>
    <rect x="10" y="6" width="28" height="36" rx="4" fill="url(#diaryCov)" />
    <rect x="10" y="6" width="6" height="36" rx="2" fill="#881337" />
    <path d="M27 21c-2.5 0-4 2-4 2s-1.5-2-4-2a4 4 0 0 0-4 4c0 4.5 8 9 8 9s8-4.5 8-9a4 4 0 0 0-4-4Z" fill="#ffe4e6" />
  </svg>
);

export const CalculatorIcon: React.FC<{ className?: string }> = ({ className = 'w-8 h-8' }) => (
  <svg viewBox="0 0 48 48" className={className}>
    <rect x="9" y="6" width="30" height="36" rx="5" fill="#334155" />
    <rect x="13" y="10" width="22" height="8" rx="2" fill="#0f172a" />
    <rect x="13" y="22" width="6" height="5" rx="1" fill="#64748b" />
    <rect x="21" y="22" width="6" height="5" rx="1" fill="#64748b" />
    <rect x="29" y="22" width="6" height="5" rx="1" fill="#64748b" />
    <rect x="13" y="29" width="6" height="5" rx="1" fill="#64748b" />
    <rect x="21" y="29" width="6" height="5" rx="1" fill="#64748b" />
    <rect x="29" y="29" width="6" height="9" rx="1.5" fill="#38bdf8" />
    <rect x="13" y="36" width="14" height="3" rx="1" fill="#64748b" />
  </svg>
);

export const PaintIcon: React.FC<{ className?: string }> = ({ className = 'w-8 h-8' }) => (
  <svg viewBox="0 0 48 48" className={className}>
    <path d="M24 6C13.5 6 6 13.2 6 23c0 9.4 7.2 17 17 17 2.8 0 4.6-1.8 4.6-4 0-1-.4-1.9-1-2.6-.6-.7-.9-1.5-.9-2.4 0-2 1.6-3.5 3.6-3.5h4.2C38.7 27.5 42 23.6 42 18.5 42 11.4 33.9 6 24 6Z" fill="#f8fafc" />
    <circle cx="15" cy="19" r="3.2" fill="#ef4444" />
    <circle cx="22" cy="13" r="3.2" fill="#facc15" />
    <circle cx="31" cy="15" r="3.2" fill="#22c55e" />
    <circle cx="34" cy="22" r="3.2" fill="#3b82f6" />
    <circle cx="16" cy="29" r="3.2" fill="#a855f7" />
  </svg>
);

export const MinesweeperIcon: React.FC<{ className?: string }> = ({ className = 'w-8 h-8' }) => (
  <svg viewBox="0 0 48 48" className={className}>
    <rect x="6" y="6" width="36" height="36" rx="8" fill="#1e293b" />
    <circle cx="24" cy="24" r="9" fill="#0f172a" stroke="#94a3b8" strokeWidth="1.5" />
    <path d="M24 10v28M10 24h28M14 14l20 20M34 14L14 34" stroke="#64748b" strokeWidth="2.5" strokeLinecap="round" />
    <circle cx="21" cy="21" r="2.2" fill="#f8fafc" />
    <circle cx="34" cy="14" r="5" fill="#ef4444" />
  </svg>
);

export const CardsIcon: React.FC<{ className?: string }> = ({ className = 'w-8 h-8' }) => (
  <svg viewBox="0 0 48 48" className={className}>
    <rect x="8" y="10" width="22" height="30" rx="3.5" fill="#1e3a8a" stroke="#93c5fd" strokeWidth="1.2" transform="rotate(-10 19 25)" />
    <rect x="18" y="8" width="22" height="30" rx="3.5" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.2" transform="rotate(8 29 23)" />
    <path d="M29 18c-1.5 2.5-4 4-4 6.2a2.5 2.5 0 0 0 4 2c-.1 1-.5 1.8-1.2 2.4h2.4c-.7-.6-1.1-1.4-1.2-2.4a2.5 2.5 0 0 0 4-2c0-2.2-2.5-3.7-4-6.2Z" fill="#0f172a" transform="rotate(8 29 23)" />
  </svg>
);

export const SnakeIcon: React.FC<{ className?: string }> = ({ className = 'w-8 h-8' }) => (
  <svg viewBox="0 0 48 48" className={className}>
    <rect x="5" y="5" width="38" height="38" rx="9" fill="#166534" />
    <path d="M12 34c0-9 12-9 12-17 0-6 9-6 10 0" fill="none" stroke="#4ade80" strokeWidth="6.5" strokeLinecap="round" />
    <circle cx="34.5" cy="17.5" r="4.5" fill="#22c55e" />
    <circle cx="36" cy="16" r="1.4" fill="#052e16" />
    <circle cx="14" cy="15" r="4" fill="#ef4444" />
  </svg>
);

export const PdfDocIcon: React.FC<{ className?: string }> = ({ className = 'w-8 h-8' }) => (
  <svg viewBox="0 0 48 48" className={className}>
    <path d="M10 6h19l9 9v27a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2Z" fill="#f8fafc" />
    <path d="M29 6l9 9h-9V6Z" fill="#cbd5e1" />
    <rect x="12" y="25" width="24" height="11" rx="2" fill="#dc2626" />
    <text x="24" y="33" textAnchor="middle" fill="#ffffff" fontSize="8" fontWeight="bold" fontFamily="sans-serif">
      PDF
    </text>
  </svg>
);

export const TextDocIcon: React.FC<{ className?: string }> = ({ className = 'w-8 h-8' }) => (
  <svg viewBox="0 0 48 48" className={className}>
    <path d="M10 6h19l9 9v27a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2Z" fill="#f8fafc" />
    <path d="M29 6l9 9h-9V6Z" fill="#cbd5e1" />
    <path d="M14 22h20M14 28h20M14 34h13" stroke="#64748b" strokeWidth="2.4" strokeLinecap="round" />
  </svg>
);

export const FolderYellowIcon: React.FC<{ className?: string }> = ({ className = 'w-8 h-8' }) => (
  <svg viewBox="0 0 48 48" className={className}>
    <path d="M5 13a4 4 0 0 1 4-4h10l4 4h16a4 4 0 0 1 4 4v4H5v-8Z" fill="#f59e0b" />
    <rect x="5" y="16" width="38" height="23" rx="4" fill="#fbbf24" />
  </svg>
);

export const DownloadsFolderIcon: React.FC<{ className?: string }> = ({ className = 'w-8 h-8' }) => (
  <svg viewBox="0 0 48 48" className={className}>
    <path d="M5 13a4 4 0 0 1 4-4h10l4 4h16a4 4 0 0 1 4 4v4H5v-8Z" fill="#0284c7" />
    <rect x="5" y="16" width="38" height="23" rx="4" fill="#38bdf8" />
    <path d="M24 22v10m0 0-4-4m4 4 4-4" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const PorchCamIcon: React.FC<{ className?: string }> = ({ className = 'w-8 h-8' }) => (
  <svg viewBox="0 0 48 48" className={className}>
    <defs>
      <linearGradient id="camBody" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#334155" />
        <stop offset="100%" stopColor="#0f172a" />
      </linearGradient>
    </defs>
    <rect x="11" y="5" width="26" height="38" rx="6" fill="url(#camBody)" stroke="#475569" strokeWidth="1.4" />
    <circle cx="24" cy="18" r="8.5" fill="#020617" stroke="#38bdf8" strokeWidth="1.6" />
    <circle cx="24" cy="18" r="4.5" fill="#0ea5e9" opacity="0.75" />
    <circle cx="22.5" cy="16.5" r="1.5" fill="#e0f2fe" />
    <circle cx="24" cy="34" r="3.5" fill="#020617" stroke="#94a3b8" strokeWidth="1.2" />
    <circle cx="31" cy="10" r="1.6" fill="#ef4444" />
  </svg>
);

export const AuthenticatorIcon: React.FC<{ className?: string }> = ({ className = 'w-8 h-8' }) => (
  <svg viewBox="0 0 48 48" className={className}>
    <defs>
      <linearGradient id="authShield" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#10b981" />
        <stop offset="100%" stopColor="#047857" />
      </linearGradient>
    </defs>
    <path
      d="M24 5 9 11v12c0 9.8 6.4 18.6 15 21 8.6-2.4 15-11.2 15-21V11L24 5Z"
      fill="url(#authShield)"
      stroke="#6ee7b7"
      strokeWidth="1.4"
    />
    <rect x="17" y="21" width="14" height="11" rx="2.5" fill="#022c22" />
    <path d="M20 21v-3a4 4 0 0 1 8 0v3" fill="none" stroke="#ecfdf5" strokeWidth="2.2" strokeLinecap="round" />
    <circle cx="24" cy="26.5" r="1.6" fill="#34d399" />
  </svg>
);

export const CheeseIcon: React.FC<{ className?: string }> = ({ className = 'w-8 h-8' }) => (
  <svg viewBox="0 0 48 48" className={className}>
    <path
      d="M6 21 38 9c3.5 2.5 5 6.8 5 11v15a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3V21Z"
      fill="#facc15"
      stroke="#ca8a04"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
    <path d="M6 21h37v14a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3V21Z" fill="#eab308" opacity="0.5" />
    <circle cx="16" cy="29" r="3.4" fill="#a16207" />
    <circle cx="28" cy="26" r="2.6" fill="#a16207" />
    <circle cx="34" cy="33" r="3" fill="#a16207" />
    <circle cx="23" cy="34" r="2" fill="#a16207" />
  </svg>
);
