import type {
  BrowserPage,
  CaseConfig,
  ChatThread,
  FileNode,
  MusicTrack,
  NoteItem,
  PhotoItem,
} from '../types/os';

/**
 * ============================================================================
 * DATA-DRIVEN CASE TEMPLATE
 * Replace these entries with your own missing-person story, clues, & puzzles.
 * Every app on the desktop reads directly from this file.
 * ============================================================================
 */

export const CASE_CONFIG: CaseConfig = {
  ownerName: 'Maya Lin',
  ownerHandle: '@mayalin_studio',
  laptopName: 'MAYA-BOOK-PRO',
  lockPassword: '1042',
  lockHint: 'PIN Hint: Check sticky note on login screen (or enter 1042)',
  caseBrief:
    'Maya Lin went missing 18 hours ago. Her laptop was recovered from her desk. Investigate her files, messages, photos, and browser history to find who she met, where she went, and submit the Emergency Dispatch.',
  solution: {
    suspect: 'Julian Vance (@jvance_ops)',
    location: 'Pier 14 Boathouse — North Dock',
    evidenceFile: 'voice_memo_final.wav',
  },
  suspectOptions: [
    'Julian Vance (@jvance_ops)',
    'Elena Rostova (@elena.r)',
    'Marcus Chen (@mchen_dev)',
    'Unknown Caller (#409)',
  ],
  locationOptions: [
    'Pier 14 Boathouse — North Dock',
    'Oakridge Subway Station',
    'Meridian Coffee Roasters',
    'Vance Logistics Warehouse #7',
  ],
  evidenceOptions: [
    'voice_memo_final.wav',
    'receipt_uber_1142pm.txt',
    'parking_lot_cam.png',
    'draft_email_unsent.txt',
  ],
};

export const INITIAL_FILES: FileNode[] = [
  // Root folders
  { id: 'desktop', name: 'Desktop', type: 'folder', parentId: null, modified: 'Dec 14, 11:20 PM' },
  { id: 'documents', name: 'Documents', type: 'folder', parentId: null, modified: 'Dec 14, 10:05 PM' },
  { id: 'downloads', name: 'Downloads', type: 'folder', parentId: null, modified: 'Dec 14, 09:41 PM' },
  { id: 'pictures', name: 'Pictures', type: 'folder', parentId: null, modified: 'Dec 14, 11:10 PM' },
  { id: 'recycle', name: 'Recycle Bin', type: 'folder', parentId: null, modified: 'Dec 14, 11:48 PM' },

  // Desktop files
  {
    id: 'readme-case',
    name: 'CASE_BRIEF.txt',
    type: 'text',
    parentId: 'desktop',
    size: '2 KB',
    modified: 'Dec 14, 11:55 PM',
    content:
      'INVESTIGATOR BRIEF\n------------------\nSubject: Maya Lin (Missing since 11:45 PM)\nDevice: Recovered from apartment desk.\n\nObjective:\n1. Unlock restricted folders and inspect her apps.\n2. Identify who she was meeting.\n3. Pinpoint her exact destination.\n4. Submit findings in the Emergency Dispatch app.',
  },
  {
    id: 'vault-folder',
    name: 'Private_Backup.vault',
    type: 'vault',
    parentId: 'documents',
    size: '18.4 MB',
    modified: 'Dec 14, 11:39 PM',
    lockedPassword: '7391',
    passwordHint: '4-digit code hidden in the dark corner of photo IMG_4092 (use Photos Forensics).',
    content:
      'DECRYPTED ARCHIVE — MAYA LIN\n============================\n[ATTACHED EVIDENCE: voice_memo_final.wav]\n\nTranscript:\n"If anyone finds this, Julian told me to meet him alone at Pier 14 Boathouse — North Dock at 11:30 PM. He said he had the server logs, but I just saw his car pull up with two other guys. Leaving my laptop behind so they can\'t track my phone..."',
  },

  // Documents
  {
    id: 'doc-schedule',
    name: 'december_schedule.txt',
    type: 'text',
    parentId: 'documents',
    size: '4 KB',
    modified: 'Dec 13, 04:12 PM',
    content:
      'DEC 14 SCHEDULE\n- 10:00 AM: Studio sync with Elena\n- 03:30 PM: Coffee @ Meridian\n- 09:00 PM: Backup files before meeting?\n- 11:30 PM: [REDACTED — see Messages]',
  },
  {
    id: 'doc-encoded',
    name: '.sys_trace_log.txt',
    type: 'text',
    parentId: 'documents',
    size: '1 KB',
    modified: 'Dec 14, 11:44 PM',
    hidden: true,
    content:
      'HIDDEN SYSTEM LOG (Base64 Payload):\nUGllciAxNCBCb2F0aG91c2UgLSBOb3J0aCBEb2Nr\n\nHint: Open Terminal and run `decode UGllciAxNCBCb2F0aG91c2UgLSBOb3J0aCBEb2Nr`',
  },

  // Downloads
  {
    id: 'dl-ticket',
    name: 'receipt_uber_1142pm.txt',
    type: 'text',
    parentId: 'downloads',
    size: '1 KB',
    modified: 'Dec 14, 11:42 PM',
    content:
      'RIDE RECEIPT #88412\nPickup: 412 Elm Ave\nDropoff: North Harbor Access Rd (near Pier 14)\nTime: 11:22 PM\nFare: $18.40',
  },

  // Pictures shortcuts
  {
    id: 'pic-1',
    name: 'IMG_4091_studio.png',
    type: 'image',
    parentId: 'pictures',
    size: '3.2 MB',
    modified: 'Dec 14, 06:15 PM',
    photoId: 'photo-1',
  },
  {
    id: 'pic-2',
    name: 'IMG_4092_parking_cam.png',
    type: 'image',
    parentId: 'pictures',
    size: '4.1 MB',
    modified: 'Dec 14, 11:08 PM',
    photoId: 'photo-2',
  },

  // Recycle Bin
  {
    id: 'trash-draft',
    name: 'draft_email_unsent.txt',
    type: 'text',
    parentId: 'recycle',
    size: '2 KB',
    modified: 'Dec 14, 11:31 PM',
    deleted: true,
    content:
      'TO: security@company.internal\nSUBJECT: Julian Vance access logs\n\nI have proof Julian Vance (@jvance_ops) has been siphoning client keys. He asked to meet tonight at 11:30 PM to "talk it out."',
  },
];

export const INITIAL_PHOTOS: PhotoItem[] = [
  {
    id: 'photo-1',
    title: 'Studio Desk — Afternoon',
    filename: 'IMG_4091_studio.png',
    dateTaken: 'Dec 14, 06:15 PM',
    location: '412 Elm Ave, Apt 4B',
    device: 'iPhone 15 Pro',
    resolution: '4032 × 3024',
    sceneLabel: 'Desk Setup / Coffee Cup / Notebook',
    accentColor: '#38bdf8',
  },
  {
    id: 'photo-2',
    title: 'Night Street / Dark Garage',
    filename: 'IMG_4092_parking_cam.png',
    dateTaken: 'Dec 14, 11:08 PM',
    location: 'North Harbor Entrance',
    device: 'Dashcam Export',
    resolution: '1920 × 1080',
    sceneLabel: 'Low-Light Security Frame (Boost Brightness!)',
    hiddenClueText: 'VAULT PIN: 7391',
    accentColor: '#f43f5e',
  },
  {
    id: 'photo-3',
    title: 'Harbor Pier Sign',
    filename: 'IMG_4093_harbor.png',
    dateTaken: 'Dec 14, 11:25 PM',
    location: 'Pier 14 North Dock',
    device: 'iPhone 15 Pro',
    resolution: '4032 × 3024',
    sceneLabel: 'Foggy Dockside — Empty Pier 14',
    accentColor: '#a855f7',
  },
];

export const INITIAL_CHATS: ChatThread[] = [
  {
    id: 'chat-julian',
    contactName: 'Julian Vance',
    handle: '@jvance_ops',
    avatarColor: '#f43f5e',
    status: 'Last seen 11:51 PM',
    unread: 2,
    lastActive: '11:51 PM',
    messages: [
      { id: 'm1', sender: 'them', text: 'Maya, did you send those logs to anyone yet?', time: '10:48 PM' },
      { id: 'm2', sender: 'owner', text: 'No. I told you I wanted an explanation first.', time: '10:52 PM' },
      {
        id: 'm3',
        sender: 'them',
        text: 'Good. Meet me at Pier 14 Boathouse (North Dock) at 11:30. Come alone.',
        time: '11:01 PM',
      },
      { id: 'm4', sender: 'them', text: 'I see your Uber just pulled in. Walk to the north gate.', time: '11:24 PM' },
      { id: 'm5', sender: 'them', text: 'Maya? Why did you leave your laptop online?', time: '11:51 PM' },
    ],
  },
  {
    id: 'chat-elena',
    contactName: 'Elena Rostova',
    handle: '@elena.r',
    avatarColor: '#38bdf8',
    status: 'Online',
    unread: 0,
    lastActive: '09:15 PM',
    messages: [
      { id: 'e1', sender: 'them', text: 'Hey, still on for tomorrow morning?', time: '09:10 PM' },
      { id: 'e2', sender: 'owner', text: 'Yeah, unless tonight goes sideways. Talk soon.', time: '09:15 PM' },
    ],
  },
  {
    id: 'chat-marcus',
    contactName: 'Marcus Chen',
    handle: '@mchen_dev',
    avatarColor: '#10b981',
    status: 'Offline',
    unread: 0,
    lastActive: '07:40 PM',
    messages: [
      {
        id: 'mc1',
        sender: 'owner',
        text: 'Marcus, if I ever lock a file with 4 digits I always hide the number in my dark photos.',
        time: '07:38 PM',
      },
      { id: 'mc2', sender: 'them', text: 'Haha noted, spy girl.', time: '07:40 PM' },
    ],
  },
];

export const INITIAL_NOTES: NoteItem[] = [
  {
    id: 'note-1',
    title: 'Quick Reminders',
    updatedAt: 'Dec 14, 08:20 PM',
    color: 'amber',
    content:
      '- Charge spare battery\n- Turn on hidden files in Explorer if logs disappear\n- Never trust Julian when he says "come alone"',
  },
  {
    id: 'note-2',
    title: 'Backup Codes (Locked)',
    updatedAt: 'Dec 14, 11:00 PM',
    color: 'rose',
    lockedPassword: '7391',
    content:
      'Emergency backup unlocked.\nIf something happens to me tonight, check Private_Backup.vault in Documents and submit everything in Emergency Dispatch.',
  },
];

export const INITIAL_TRACKS: MusicTrack[] = [
  {
    id: 'trk-1',
    title: 'Midnight Harbor (Demo)',
    artist: 'Nocturne FM',
    album: 'Late Shift Tapes',
    durationSec: 184,
    coverGradient: 'from-indigo-600 via-purple-700 to-slate-900',
    bpm: 84,
    baseFreq: 220,
    lyrics:
      '[00:12] Fog on the water, Pier fourteen\n[00:28] Nobody watches the northern screen\n[00:44] Leave the keys on the wooden floor\n[01:02] Lock the vault behind the door',
  },
  {
    id: 'trk-2',
    title: 'Static Signal',
    artist: 'Kairo',
    album: 'Glass OS',
    durationSec: 152,
    coverGradient: 'from-cyan-600 via-teal-700 to-slate-900',
    bpm: 96,
    baseFreq: 261.63,
    lyrics: '[Instrumental Synth Loop — Use for atmospheric focus]',
  },
  {
    id: 'trk-3',
    title: 'Dead Drop 404',
    artist: 'Maya Lin (Voice Scratch)',
    album: 'Unreleased',
    durationSec: 95,
    coverGradient: 'from-rose-600 via-pink-800 to-slate-900',
    bpm: 72,
    baseFreq: 196,
    lyrics: '[Audio note placeholder — replace with your custom clue lyrics!]',
  },
];

export const INITIAL_BROWSER_PAGES: BrowserPage[] = [
  {
    url: 'https://harbor-news.local/alerts',
    title: 'Harbor City Alerts — Live',
    favicon: '📰',
    category: 'News',
    bodyHtml: `
      <div class="space-y-4">
        <div class="border-b border-white/10 pb-3">
          <span class="text-xs font-semibold uppercase tracking-wider text-rose-400">Local Advisory • Dec 14</span>
          <h1 class="text-2xl font-bold text-white mt-1">North Harbor Dock Closure Notice</h1>
          <p class="text-sm text-slate-400 mt-1">Posted 9:00 PM • Harbor Port Authority</p>
        </div>
        <p class="text-slate-300 leading-relaxed">
          Maintenance crews have temporarily disabled exterior streetlights along <strong>Pier 14 Boathouse (North Dock)</strong> until 6:00 AM. Boaters and pedestrians are advised to avoid the area overnight.
        </p>
        <div class="rounded-lg bg-white/5 border border-white/10 p-4 text-sm text-slate-300">
          <strong>Emergency Tip Line:</strong> Use the desktop <em>Emergency Dispatch</em> app to submit verified coordinates and suspect details directly to Harbor PD.
        </div>
      </div>
    `,
  },
  {
    url: 'https://maps.local/pier14',
    title: 'CityMaps — Pier 14 North Dock',
    favicon: '📍',
    category: 'Maps',
    bodyHtml: `
      <div class="space-y-4">
        <div class="flex items-center justify-between border-b border-white/10 pb-3">
          <div>
            <h1 class="text-xl font-bold text-white">Pier 14 Boathouse — North Dock</h1>
            <p class="text-xs text-slate-400">Coordinates: 47.6062° N, 122.3321° W</p>
          </div>
          <span class="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-medium">Pinned by Maya • 11:21 PM</span>
        </div>
        <div class="h-44 rounded-xl bg-gradient-to-br from-slate-800 via-slate-900 to-indigo-950 border border-white/10 flex items-center justify-center relative overflow-hidden">
          <div class="absolute inset-0 opacity-20" style="background-image: radial-gradient(#38bdf8 1px, transparent 1px); background-size: 18px 18px;"></div>
          <div class="text-center z-10">
            <div class="w-4 h-4 rounded-full bg-rose-500 animate-ping mx-auto mb-2"></div>
            <p class="text-sm font-semibold text-white">Last Saved Destination</p>
            <p class="text-xs text-slate-400">North Harbor Access Rd → Pier 14</p>
          </div>
        </div>
      </div>
    `,
  },
  {
    url: 'https://cloud.local/status',
    title: 'CloudVault Security Log',
    favicon: '🔒',
    category: 'Security',
    bodyHtml: `
      <div class="space-y-3">
        <h1 class="text-xl font-bold text-white">Recent Account Activity</h1>
        <div class="divide-y divide-white/10 rounded-lg border border-white/10 bg-white/5 text-sm">
          <div class="p-3 flex justify-between">
            <span class="text-slate-200">Login — MAYA-BOOK-PRO</span>
            <span class="text-emerald-400">11:39 PM (Verified)</span>
          </div>
          <div class="p-3 flex justify-between">
            <span class="text-slate-200">Encrypted File Created: Private_Backup.vault</span>
            <span class="text-sky-400">11:39 PM</span>
          </div>
          <div class="p-3 flex justify-between">
            <span class="text-slate-200">Remote Ping Attempt (@jvance_ops)</span>
            <span class="text-rose-400">11:51 PM (Blocked)</span>
          </div>
        </div>
      </div>
    `,
  },
];
