export type AppId =
  | 'explorer'
  | 'photos'
  | 'messages'
  | 'notes'
  | 'music'
  | 'browser'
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
  type: 'folder' | 'text' | 'image' | 'audio' | 'vault' | 'link';
  parentId: string | null;
  size?: string;
  modified?: string;
  hidden?: boolean;
  deleted?: boolean;
  lockedPassword?: string;
  passwordHint?: string;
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
  /** CSS gradient or image URL; supports hidden text revealed via brightness/contrast */
  imageUrl?: string;
  hiddenClueText?: string;
  sceneLabel: string;
  accentColor: string;
}

export interface ChatMessage {
  id: string;
  sender: 'owner' | 'them';
  text: string;
  time: string;
  attachment?: string;
}

export interface ChatThread {
  id: string;
  contactName: string;
  handle: string;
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
  favicon: string;
  category: string;
  bodyHtml: string;
}

export interface CaseConfig {
  ownerName: string;
  ownerHandle: string;
  laptopName: string;
  lockPassword: string;
  lockHint: string;
  caseBrief: string;
  solution: {
    suspect: string;
    location: string;
    evidenceFile: string;
  };
  suspectOptions: string[];
  locationOptions: string[];
  evidenceOptions: string[];
}
