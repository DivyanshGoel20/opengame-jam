export type AppId =
  | 'explorer'
  | 'photos'
  | 'messages'
  | 'notes'
  | 'music'
  | 'browser'
  | 'snake'
  | 'pdf'
  | 'calculator'
  | 'paint'
  | 'diary'
  | 'minesweeper'
  | 'cards'
  | 'porchcam'
  | 'authenticator'
  | 'terminal'
  | 'dispatch';

export interface WindowState {
  id: string;
  appId: AppId;
  title: string;
  x: number;
  y: number;
  width: number;
  height: number;
  isMinimized: boolean;
  isMaximized: boolean;
  zIndex: number;
  payload?: Record<string, unknown>;
}

export interface NotificationToast {
  id: string;
  appId: AppId;
  title: string;
  message: string;
  timestamp: string;
}

export interface FileNode {
  id: string;
  name: string;
  type: 'folder' | 'text' | 'pdf' | 'image' | 'audio' | 'vault' | 'link';
  parentId: string | null;
  size?: string;
  modified?: string;
  hidden?: boolean;
  deleted?: boolean;
  lockedPassword?: string;
  passwordHint?: string;
  opensAtTime?: string;
  content?: string;
  photoId?: string;
  url?: string;
}

export interface PhotoItem {
  id: string;
  title: string;
  filename: string;
  dateTaken: string;
  location: string;
  device: string;
  resolution: string;
  imageUrl?: string;
  qrData?: string;
  sceneLabel: string;
  accentColor: string;
}

export interface ChatMessage {
  id: string;
  sender: 'owner' | 'them';
  text: string;
  time: string;
  dateLabel?: string;
  imageUrl?: string;
}

export interface ChatThread {
  id: string;
  contactName: string;
  avatarColor: string;
  status: string;
  unread: number;
  lastActive: string;
  messages: ChatMessage[];
}

export interface NoteItem {
  id: string;
  title: string;
  updatedAt: string;
  color: 'amber' | 'sky' | 'rose' | 'slate';
  lockedPassword?: string;
  content: string;
}

export interface MusicTrack {
  id: string;
  title: string;
  artist: string;
  album: string;
  durationSec: number;
  coverGradient: string;
  bpm: number;
  baseFreq: number;
  lyrics: string;
}

export interface BrowserPage {
  url: string;
  title: string;
  kind: 'news' | 'mail' | 'social' | 'qr' | 'portfolio' | 'sos';
}

export interface SocialComment {
  id: string;
  author: string;
  handle: string;
  text: string;
  time: string;
}

export interface SocialPost {
  id: string;
  author: string;
  handle: string;
  avatarColor: string;
  time: string;
  text: string;
  imageUrl?: string;
  likes: number;
  bookmarked?: boolean;
  comments: SocialComment[];
}

export interface EmailMessage {
  id: string;
  folder: 'inbox' | 'sent' | 'drafts' | 'trash';
  from: string;
  to: string;
  subject: string;
  date: string;
  body: string;
}

export interface LaptopConfig {
  ownerName: string;
  laptopName: string;
  lockPassword: string;
  lockHint: string;
}
