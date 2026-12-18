import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  FileWarning,
  Folder,
  Globe,
  Heart,
  History,
  Home,
  Image as ImageIcon,
  Inbox,
  Lock,
  Mail,
  MessageCircle,
  Newspaper,
  Plus,
  QrCode,
  RotateCw,
  Search,
  Send,
  ShieldAlert,
  Trash2,
  Upload,
  User,
  WifiOff,
  X,
} from 'lucide-react';
import {
  INITIAL_BROWSER_PAGES,
  INITIAL_EMAILS,
  INITIAL_FILES,
  INITIAL_PHOTOS,
  INITIAL_SOCIAL_POSTS,
} from '../../data/caseData';
import type { EmailMessage, FileNode, PhotoItem, SocialPost } from '../../types/os';
import type { PorchCapturePayload } from './PorchCamApp';
import { sound } from '../../utils/sound';
import { getPulseFeedTotp } from '../../utils/totp';
import { fnv1aHex } from '../../utils/hash';

interface TabItem {
  id: string;
  url: string;
  title: string;
}

const HOME_URL = 'about:home';

const normalizeUrl = (raw: string) => {
  const trimmed = raw.trim().toLowerCase();
  if (!trimmed || trimmed === 'about:home' || trimmed === 'home') return HOME_URL;
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed.replace(/^http:\/\//, 'https://').replace(/\/+$/, '');
  }
  return `https://${trimmed.replace(/\/+$/, '')}`;
};

const resolveTitle = (url: string) => {
  if (url === HOME_URL) return 'New Tab';
  const found = INITIAL_BROWSER_PAGES.find((p) => p.url.toLowerCase() === url);
  return found ? found.title : '404 Not Found';
};

interface BrowserAppProps {
  wifiConnected: boolean;
  downloadedCaptures?: PorchCapturePayload[];
  onAcceptCookie?: () => void;
  onTriggerEnding?: () => void;
}

export const BrowserApp: React.FC<BrowserAppProps> = ({
  wifiConnected,
  downloadedCaptures = [],
  onAcceptCookie,
  onTriggerEnding,
}) => {
  const [tabs, setTabs] = useState<TabItem[]>([
    { id: 'tab-1', url: HOME_URL, title: 'New Tab' },
  ]);
  const [activeTabId, setActiveTabId] = useState<string>('tab-1');
  const [urlInput, setUrlInput] = useState<string>('');
  const [mailFolder, setMailFolder] = useState<EmailMessage['folder']>('inbox');
  const [selectedEmailId, setSelectedEmailId] = useState<string | null>(null);
  const [mailUnlocked, setMailUnlocked] = useState(false);
  const [mailPasswordInput, setMailPasswordInput] = useState('');
  const [mailPasswordError, setMailPasswordError] = useState(false);
  const [cookieDismissedTabs, setCookieDismissedTabs] = useState<Record<string, boolean>>({});
  const [cookieAccepted, setCookieAccepted] = useState(false);

  // PulseFeed state
  const [socialUnlocked, setSocialUnlocked] = useState(false);
  const [socialAuthInput, setSocialAuthInput] = useState('');
  const [socialAuthError, setSocialAuthError] = useState(false);
  const [socialTab, setSocialTab] = useState<'feed' | 'bookmarks' | 'profile'>('feed');
  const [posts, setPosts] = useState<SocialPost[]>(INITIAL_SOCIAL_POSTS);
  const [likedIds, setLikedIds] = useState<Record<string, boolean>>({});
  const [openComments, setOpenComments] = useState<Record<string, boolean>>({});

  // QuickQR state
  const [qrPickerOpen, setQrPickerOpen] = useState(false);
  const [qrPickerFolderId, setQrPickerFolderId] = useState<string>('pictures');
  const [qrStagedFile, setQrStagedFile] = useState<{ file: FileNode; photo?: PhotoItem } | null>(null);
  const [qrPickedFile, setQrPickedFile] = useState<FileNode | null>(null);
  const [qrScanning, setQrScanning] = useState(false);
  const [qrResult, setQrResult] = useState<{ ok: boolean; text: string } | null>(null);

  // Browser History state (starts empty, populates as user visits sites)
  const [history, setHistory] = useState<
    Array<{ id: string; url: string; title: string; visitedAt: string }>
  >([]);
  const [historyOpen, setHistoryOpen] = useState(false);

  // SOS Report state
  const [sosVictimName, setSosVictimName] = useState('');
  const [sosSuspectName, setSosSuspectName] = useState('');
  const [sosAddress, setSosAddress] = useState('');
  const [sosType, setSosType] = useState('');
  const [sosUrgency, setSosUrgency] = useState('');
  const [sosNotes, setSosNotes] = useState('');
  const [sosFeedback, setSosFeedback] = useState<string | null>(null);
  const [sosAttempts, setSosAttempts] = useState(0);

  const activeTab = tabs.find((t) => t.id === activeTabId) || tabs[0];

  const recordHistory = (url: string, title: string) => {
    if (!wifiConnected || url === HOME_URL) return;
    const visitedAt = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
    setHistory((prev) => {
      if (prev[0]?.url === url) return prev;
      return [{ id: `hist-${Date.now()}-${Math.random()}`, url, title, visitedAt }, ...prev];
    });
  };

  const navigateTab = (rawUrl: string) => {
    sound.playClick();
    const normalized = normalizeUrl(rawUrl);
    const title = resolveTitle(normalized);
    setTabs((prev) =>
      prev.map((t) => (t.id === activeTab.id ? { ...t, url: normalized, title } : t))
    );
    setUrlInput(normalized === HOME_URL ? '' : normalized);
    setHistoryOpen(false);
    recordHistory(normalized, title);
    setCookieDismissedTabs((prev) => {
      const next = { ...prev };
      delete next[activeTab.id];
      return next;
    });
  };

  const handleRefresh = () => {
    sound.playClick();
    setCookieDismissedTabs((prev) => {
      const next = { ...prev };
      delete next[activeTab.id];
      return next;
    });
  };

  const openInNewTab = (rawUrl: string) => {
    sound.playClick();
    const normalized = normalizeUrl(rawUrl);
    const title = resolveTitle(normalized);
    const id = `tab-${Date.now()}`;
    setTabs((prev) => [...prev, { id, url: normalized, title }]);
    setActiveTabId(id);
    setUrlInput(normalized === HOME_URL ? '' : normalized);
    setHistoryOpen(false);
    recordHistory(normalized, title);
  };

  const handleNewTab = () => {
    sound.playClick();
    const id = `tab-${Date.now()}`;
    setTabs((prev) => [...prev, { id, url: HOME_URL, title: 'New Tab' }]);
    setActiveTabId(id);
    setUrlInput('');
  };

  const handleCloseTab = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    sound.playClick();
    if (tabs.length === 1) {
      setTabs([{ id: 'tab-1', url: HOME_URL, title: 'New Tab' }]);
      setActiveTabId('tab-1');
      setUrlInput('');
      return;
    }
    const idx = tabs.findIndex((t) => t.id === id);
    const nextTabs = tabs.filter((t) => t.id !== id);
    setTabs(nextTabs);
    if (id === activeTabId) {
      const nextActive = nextTabs[Math.max(0, idx - 1)];
      setActiveTabId(nextActive.id);
      setUrlInput(nextActive.url === HOME_URL ? '' : nextActive.url);
    }
  };

  const handleSelectTab = (tab: TabItem) => {
    sound.playClick();
    setActiveTabId(tab.id);
    setUrlInput(tab.url === HOME_URL ? '' : tab.url);
  };

  const matchedPage = INITIAL_BROWSER_PAGES.find(
    (p) => p.url.toLowerCase() === activeTab.url.toLowerCase()
  );

  const renderMailApp = () => {
    if (!mailUnlocked) {
      return (
        <div className="h-full flex items-center justify-center bg-[#12151c] p-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (fnv1aHex(mailPasswordInput.trim()) === '6a3afdcc') {
                sound.playUnlock();
                setMailPasswordError(false);
                setMailUnlocked(true);
              } else {
                sound.playClick();
                setMailPasswordError(true);
              }
            }}
            className="w-full max-w-sm rounded-2xl bg-[#1a1f29] border border-white/10 p-7 shadow-2xl space-y-4"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-sky-500/15 border border-sky-400/30 flex items-center justify-center">
                <Mail className="w-5 h-5 text-sky-400" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-white">Postline</h2>
                <p className="text-xs text-slate-400">Sign in to continue</p>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs text-slate-400">Email</label>
              <input
                type="email"
                value="maya.lin@postline.net"
                readOnly
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#11141b] border border-white/10 text-sm text-slate-300 focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs text-slate-400">Password</label>
              <input
                type="password"
                value={mailPasswordInput}
                onChange={(e) => {
                  setMailPasswordInput(e.target.value);
                  if (mailPasswordError) setMailPasswordError(false);
                }}
                placeholder="Enter password"
                autoFocus
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#11141b] border border-white/15 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-sky-400"
              />
            </div>

            {mailPasswordError && (
              <div className="text-xs text-rose-400">Incorrect password.</div>
            )}

            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-[#0078d4] hover:bg-[#106ebe] text-xs font-semibold text-white transition-colors cursor-pointer"
            >
              Sign In
            </button>
          </form>
        </div>
      );
    }

    const folderEmails = INITIAL_EMAILS.filter((em) => em.folder === mailFolder);
    const selectedEmail =
      folderEmails.find((em) => em.id === selectedEmailId) || folderEmails[0] || null;
    const draftCount = INITIAL_EMAILS.filter((em) => em.folder === 'drafts').length;

    return (
      <div className="flex h-full bg-[#141414] text-slate-200">
        {/* Mail Sidebar */}
        <div className="w-48 shrink-0 border-r border-white/10 bg-[#1b1b1b] p-3 space-y-1">
          <div className="flex items-center gap-2 px-2 py-2 mb-2">
            <Mail className="w-4 h-4 text-sky-400" />
            <span className="text-xs font-semibold text-white">WebMail</span>
          </div>
          {(
            [
              { id: 'inbox', label: 'Inbox', icon: <Inbox className="w-3.5 h-3.5" /> },
              {
                id: 'drafts',
                label: 'Drafts',
                badge: draftCount,
                icon: <FileWarning className="w-3.5 h-3.5 text-amber-400" />,
              },
              { id: 'sent', label: 'Sent', icon: <Send className="w-3.5 h-3.5" /> },
              { id: 'trash', label: 'Trash', icon: <Trash2 className="w-3.5 h-3.5" /> },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => {
                sound.playClick();
                setMailFolder(f.id);
                setSelectedEmailId(null);
              }}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs cursor-pointer ${mailFolder === f.id
                ? 'bg-sky-500/20 text-sky-300 font-medium'
                : 'hover:bg-white/5 text-slate-300'
                }`}
            >
              <span className="flex items-center gap-2">
                {f.icon}
                {f.label}
              </span>
              {'badge' in f && f.badge ? (
                <span className="px-1.5 py-0.2 rounded-full bg-amber-500/20 text-amber-300 text-[10px]">
                  {f.badge}
                </span>
              ) : null}
            </button>
          ))}
        </div>

        {/* Email List */}
        <div className="w-64 shrink-0 border-r border-white/10 bg-[#171717] overflow-y-auto divide-y divide-white/5">
          {folderEmails.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-500">No messages</div>
          ) : (
            folderEmails.map((em) => {
              const active = selectedEmail?.id === em.id;
              return (
                <button
                  key={em.id}
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setSelectedEmailId(em.id);
                  }}
                  className={`w-full text-left p-3.5 transition-colors cursor-pointer ${active ? 'bg-sky-500/15' : 'hover:bg-white/5'
                    }`}
                >
                  <div className="flex items-center justify-between text-[11px] text-slate-400 mb-0.5">
                    <span className="truncate font-medium text-slate-200">
                      {em.folder === 'drafts' ? `To: ${em.to}` : em.from}
                    </span>
                  </div>
                  <div className="text-xs font-semibold text-white truncate">{em.subject}</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">{em.date}</div>
                </button>
              );
            })
          )}
        </div>

        {/* Email Body */}
        <div className="flex-1 p-6 overflow-y-auto">
          {selectedEmail ? (
            <div className="max-w-xl space-y-4">
              <div className="border-b border-white/10 pb-3">
                {selectedEmail.folder === 'drafts' && (
                  <span className="inline-block px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[10px] font-semibold uppercase mb-2">
                    Unsent Draft
                  </span>
                )}
                <h2 className="text-lg font-semibold text-white">{selectedEmail.subject}</h2>
                <div className="text-xs text-slate-400 mt-1 space-y-0.5">
                  <div>From: {selectedEmail.from}</div>
                  <div>To: {selectedEmail.to}</div>
                  <div>Date: {selectedEmail.date}</div>
                </div>
              </div>
              <pre className="text-sm text-slate-200 whitespace-pre-wrap font-sans leading-relaxed select-text cursor-text">
                {selectedEmail.body}
              </pre>
            </div>
          ) : (
            <div className="h-full flex items-center justify-center text-xs text-slate-500">
              Select an email to read
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderSocialApp = () => {
    if (!socialUnlocked) {
      return (
        <div className="h-full flex items-center justify-center bg-[#0f131a] p-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const entered = socialAuthInput.replace(/\s+/g, '');
              const current = getPulseFeedTotp().code;
              const prevWindow = getPulseFeedTotp(Date.now() - 5000).code;
              if (entered === current || entered === prevWindow) {
                sound.playUnlock();
                setSocialAuthError(false);
                setSocialUnlocked(true);
              } else {
                sound.playClick();
                setSocialAuthError(true);
              }
            }}
            className="w-full max-w-sm rounded-2xl bg-[#181d26] border border-white/10 p-7 shadow-2xl space-y-4"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-sky-500/15 border border-sky-400/30 flex items-center justify-center">
                <Lock className="w-5 h-5 text-sky-400" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-white">PulseFeed</h2>
                <p className="text-xs text-slate-400">Two-Factor Authentication</p>
              </div>
            </div>

            <div className="text-xs text-slate-300 leading-relaxed">
              Signed in as <span className="font-semibold text-white">@mayalin</span>. Enter the
              6-digit code from your <span className="text-emerald-400 font-medium">Authenticator</span>{' '}
              app.
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs text-slate-400">Authenticator Code</label>
              <input
                type="text"
                value={socialAuthInput}
                onChange={(e) => {
                  setSocialAuthInput(e.target.value);
                  if (socialAuthError) setSocialAuthError(false);
                }}
                placeholder="000 000"
                autoFocus
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#10141b] border border-white/15 text-center font-mono text-base tracking-[0.25em] text-white placeholder-slate-500 focus:outline-none focus:border-sky-400"
              />
            </div>

            {socialAuthError && (
              <div className="text-xs text-rose-400">Invalid authenticator code.</div>
            )}

            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-xs font-semibold text-white transition-colors cursor-pointer"
            >
              Verify &amp; Log In
            </button>
          </form>
        </div>
      );
    }

    const visiblePosts =
      socialTab === 'bookmarks'
        ? posts.filter((p) => p.bookmarked)
        : socialTab === 'profile'
          ? posts.filter((p) => p.handle === '@mayalin')
          : posts;

    const toggleLike = (id: string) => {
      sound.playClick();
      setLikedIds((prev) => ({ ...prev, [id]: !prev[id] }));
    };

    const toggleBookmark = (id: string) => {
      sound.playClick();
      setPosts((prev) =>
        prev.map((p) => (p.id === id ? { ...p, bookmarked: !p.bookmarked } : p))
      );
    };

    const renderPostText = (text: string) => {
      const parts = text.split(/(quickqr\.net)/g);
      return parts.map((part, idx) =>
        part === 'quickqr.net' ? (
          <button
            key={idx}
            type="button"
            onClick={(e) => {
              if (e.ctrlKey || e.metaKey) {
                openInNewTab('https://quickqr.net');
              } else {
                navigateTab('https://quickqr.net');
              }
            }}
            className="text-sky-400 hover:underline font-medium cursor-pointer"
            title="Click to open (Ctrl+Click for new tab)"
          >
            quickqr.net
          </button>
        ) : (
          <span key={idx}>{part}</span>
        )
      );
    };

    return (
      <div className="h-full overflow-y-auto bg-[#0b0f17] text-slate-100">
        <div className="max-w-5xl mx-auto flex min-h-full">
          {/* Left Navigation */}
          <div className="w-48 sm:w-56 shrink-0 border-r border-white/10 p-4 space-y-2 sticky top-0 self-start">
            <div className="px-3 py-2 text-lg font-bold tracking-tight text-white flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-sky-400" />
              PulseFeed
            </div>

            {[
              { id: 'feed', label: 'Home', icon: <Home className="w-4 h-4" /> },
              { id: 'bookmarks', label: 'Bookmarks', icon: <Bookmark className="w-4 h-4" /> },
              { id: 'profile', label: 'Profile', icon: <User className="w-4 h-4" /> },
            ].map((nav) => (
              <button
                key={nav.id}
                type="button"
                onClick={() => {
                  sound.playClick();
                  setSocialTab(nav.id as 'feed' | 'bookmarks' | 'profile');
                }}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-full text-sm transition-colors cursor-pointer ${socialTab === nav.id
                  ? 'bg-sky-500/15 text-sky-300 font-semibold'
                  : 'text-slate-300 hover:bg-white/5'
                  }`}
              >
                {nav.icon}
                <span>{nav.label}</span>
              </button>
            ))}
          </div>

          {/* Center Feed */}
          <div className="flex-1 min-w-0 border-r border-white/10">
            <div className="sticky top-0 z-10 px-5 py-3.5 bg-[#0b0f17]/90 backdrop-blur-md border-b border-white/10 text-sm font-semibold text-white">
              {socialTab === 'bookmarks'
                ? 'Saved Bookmarks'
                : socialTab === 'profile'
                  ? 'Maya Lin (@mayalin)'
                  : 'For You'}
            </div>

            {socialTab === 'profile' && (
              <div className="p-5 border-b border-white/10 bg-white/[0.02]">
                <div className="flex items-center gap-3.5">
                  <div className="w-14 h-14 rounded-full bg-[#0078d4] flex items-center justify-center text-lg font-bold text-white">
                    ML
                  </div>
                  <div>
                    <div className="text-base font-bold text-white">Maya Lin</div>
                    <div className="text-xs text-slate-400">@mayalin • Oakridge High &apos;27</div>
                    <div className="text-xs text-slate-300 mt-1">
                      art club + matcha + surviving ap bio
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div className="divide-y divide-white/10">
              {visiblePosts.map((post) => {
                const liked = Boolean(likedIds[post.id]);
                const commentsOpen = Boolean(openComments[post.id]);
                return (
                  <div key={post.id} className="p-5 hover:bg-white/[0.02] transition-colors">
                    <div className="flex gap-3">
                      <div
                        className="w-10 h-10 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0"
                        style={{ backgroundColor: post.avatarColor }}
                      >
                        {post.author
                          .split(' ')
                          .map((n) => n[0])
                          .join('')
                          .slice(0, 2)}
                      </div>

                      <div className="flex-1 min-w-0 space-y-2">
                        <div className="flex items-center gap-2 text-xs">
                          <span className="font-semibold text-white">{post.author}</span>
                          <span className="text-slate-400">{post.handle}</span>
                          <span className="text-slate-500">• {post.time}</span>
                        </div>

                        <p className="text-sm text-slate-100 leading-relaxed">
                          {renderPostText(post.text)}
                        </p>

                        {post.imageUrl && (
                          <div className="rounded-xl overflow-hidden border border-white/10 max-h-72">
                            <img
                              src={post.imageUrl}
                              alt=""
                              className="w-full h-full object-cover"
                            />
                          </div>
                        )}

                        {/* Actions */}
                        <div className="flex items-center gap-6 pt-1 text-xs text-slate-400">
                          <button
                            type="button"
                            onClick={() => toggleLike(post.id)}
                            className={`flex items-center gap-1.5 transition-colors cursor-pointer ${liked ? 'text-rose-400' : 'hover:text-rose-400'
                              }`}
                          >
                            <Heart className={`w-4 h-4 ${liked ? 'fill-current' : ''}`} />
                            <span>{post.likes + (liked ? 1 : 0)}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              sound.playClick();
                              setOpenComments((prev) => ({
                                ...prev,
                                [post.id]: !prev[post.id],
                              }));
                            }}
                            className="flex items-center gap-1.5 hover:text-sky-400 transition-colors cursor-pointer"
                          >
                            <MessageCircle className="w-4 h-4" />
                            <span>{post.comments.length}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => toggleBookmark(post.id)}
                            className={`flex items-center gap-1.5 transition-colors cursor-pointer ${post.bookmarked ? 'text-amber-300' : 'hover:text-amber-300'
                              }`}
                            title="Bookmark"
                          >
                            <Bookmark
                              className={`w-4 h-4 ${post.bookmarked ? 'fill-current' : ''}`}
                            />
                          </button>
                        </div>

                        {/* Comments */}
                        {commentsOpen && post.comments.length > 0 && (
                          <div className="mt-3 pt-3 border-t border-white/10 space-y-2.5">
                            {post.comments.map((c) => (
                              <div key={c.id} className="text-xs bg-white/[0.03] rounded-lg p-2.5">
                                <div className="flex items-center gap-1.5 mb-0.5">
                                  <span className="font-semibold text-white">{c.author}</span>
                                  <span className="text-slate-400">{c.handle}</span>
                                  <span className="text-slate-500">• {c.time}</span>
                                </div>
                                <p className="text-slate-200">{c.text}</p>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Sidebar on Wide Screens */}
          <div className="hidden lg:block w-64 shrink-0 p-4 space-y-4">
            <div className="rounded-xl bg-white/[0.04] border border-white/10 p-4 space-y-3">
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Trending Local
              </div>
              <div className="space-y-2.5 text-xs">
                <div>
                  <div className="font-semibold text-white">#OakridgeShowcase</div>
                  <div className="text-slate-400">142 posts</div>
                </div>
                <div>
                  <div className="font-semibold text-white">Finals Week</div>
                  <div className="text-slate-400">89 posts</div>
                </div>
                <div>
                  <div className="font-semibold text-white">Bean &amp; Leaf</div>
                  <div className="text-slate-400">31 posts</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const handleSelectQrImage = (file: FileNode, extraPhoto?: PhotoItem) => {
    sound.playClick();
    setQrPickerOpen(false);
    setQrPickedFile(file);
    setQrResult(null);
    setQrScanning(true);

    window.setTimeout(() => {
      const photo =
        extraPhoto || INITIAL_PHOTOS.find((p) => p.id === file.photoId);
      setQrScanning(false);
      if (photo?.qrData) {
        sound.playUnlock();
        setQrResult({ ok: true, text: photo.qrData });
      } else {
        sound.playError();
        setQrResult({ ok: false, text: 'No QR code detected in this image.' });
      }
    }, 650);
  };

  const renderPortfolioPage = () => (
    <div className="h-full overflow-y-auto bg-[#0f1115] text-slate-200 p-6 sm:p-10">
      <div className="max-w-4xl mx-auto space-y-10">
        {/* Header */}
        <header className="border-b border-white/10 pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="text-xs uppercase tracking-[0.2em] text-sky-400 font-semibold">
              Portfolio
            </div>
            <h1 className="text-3xl font-bold text-white mt-1">Julian Vance</h1>
            <p className="text-sm text-slate-400 mt-1">
              Freelance Visual Designer &amp; Web Developer • Harbor City
            </p>
          </div>
          <span className="text-xs text-slate-400">Available for select projects</span>
        </header>

        {/* Works Grid */}
        <section className="space-y-4">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Selected Works
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              {
                title: 'Harbor Transit Rebrand',
                tag: 'Identity • 2025',
                desc: 'Signage, route maps, and digital display system for North Harbor.',
                grad: 'from-sky-900/60 to-slate-900',
              },
              {
                title: 'Nocturne Gallery',
                tag: 'Web Design • 2025',
                desc: 'Minimalist dark-mode exhibition site for local night photography.',
                grad: 'from-indigo-900/60 to-slate-900',
              },
              {
                title: 'Pulse UI Kit',
                tag: 'Product • 2026',
                desc: 'Component library and micro-interaction system for web apps.',
                grad: 'from-emerald-900/50 to-slate-900',
              },
            ].map((work) => (
              <div
                key={work.title}
                className={`rounded-xl bg-gradient-to-br ${work.grad} border border-white/10 p-5 space-y-2`}
              >
                <div className="text-[11px] text-sky-300 font-medium">{work.tag}</div>
                <div className="text-base font-semibold text-white">{work.title}</div>
                <p className="text-xs text-slate-400 leading-relaxed">{work.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Contact Section */}
        <section className="rounded-xl bg-white/[0.04] border border-white/10 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-white">Contact Me</h2>
            <p className="text-xs text-slate-400 mt-1">
              For commissions, inquiries, or collaborations, reach me on this mail:
            </p>
          </div>
          <div className="px-4 py-2.5 rounded-lg bg-black/50 border border-sky-400/30 font-mono text-sm text-sky-300 select-all">
            j.vance@postline.net
          </div>
        </section>
      </div>
    </div>
  );

  const renderQrApp = () => {
    const pickerFolders = INITIAL_FILES.filter(
      (f) => f.parentId === null && f.type === 'folder' && f.id !== 'recycle'
    );
    const baseFiles = INITIAL_FILES.filter(
      (f) => f.parentId === qrPickerFolderId && f.type === 'image'
    );
    const extraDesktopFiles: { file: FileNode; photo: PhotoItem }[] =
      qrPickerFolderId === 'desktop'
        ? downloadedCaptures.map((cap) => ({
          file: {
            id: cap.id,
            name: cap.filename,
            type: 'image',
            parentId: 'desktop',
            size: '1.2 MB',
            modified: cap.dateTaken,
            photoId: cap.id,
          },
          photo: {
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
          },
        }))
        : [];

    const pickedPhoto =
      downloadedCaptures
        .map((cap) => ({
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
        }))
        .find((p) => p.id === qrPickedFile?.photoId) ||
      (qrPickedFile ? INITIAL_PHOTOS.find((p) => p.id === qrPickedFile.photoId) : null);

    return (
      <div className="relative h-full overflow-y-auto bg-[#111827] text-slate-100 p-6 sm:p-10 flex items-center justify-center">
        <div className="w-full max-w-lg rounded-2xl bg-[#1f2937] border border-white/10 p-6 sm:p-8 shadow-2xl space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center">
              <QrCode className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-white">QuickQR</h1>
              <p className="text-xs text-slate-400">Upload an image to scan for QR codes</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              sound.playClick();
              setQrPickerOpen(true);
            }}
            className="w-full py-8 px-4 rounded-xl border-2 border-dashed border-white/20 hover:border-emerald-400/70 bg-black/25 hover:bg-black/35 transition-colors flex flex-col items-center justify-center gap-2 cursor-pointer"
          >
            <Upload className="w-6 h-6 text-emerald-400" />
            <span className="text-xs font-semibold text-white">
              {qrPickedFile ? `Selected: ${qrPickedFile.name}` : 'Upload an Image'}
            </span>
            <span className="text-[11px] text-slate-400">
              Browse files from this computer
            </span>
          </button>

          {pickedPhoto?.imageUrl && (
            <div className="rounded-lg overflow-hidden border border-white/10 max-h-44 bg-black flex items-center justify-center">
              <img
                src={pickedPhoto.imageUrl}
                alt={pickedPhoto.title}
                className="max-h-44 object-contain"
              />
            </div>
          )}

          {qrScanning && (
            <div className="p-3.5 rounded-lg bg-emerald-500/10 border border-emerald-400/30 text-xs text-emerald-300 font-mono text-center animate-pulse">
              Scanning image for QR code...
            </div>
          )}

          {qrResult && !qrScanning && (
            <div
              className={`p-3.5 rounded-lg border text-xs font-mono ${qrResult.ok
                ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-200'
                : 'bg-white/5 border-white/10 text-slate-300'
                }`}
            >
              {qrResult.ok && qrResult.text.startsWith('http') ? (
                <div className="flex items-center justify-between gap-2">
                  <span>QR Found:</span>
                  <button
                    type="button"
                    onClick={(e) => {
                      if (e.ctrlKey || e.metaKey) {
                        openInNewTab(qrResult.text);
                      } else {
                        navigateTab(qrResult.text);
                      }
                    }}
                    className="text-sky-300 hover:underline font-semibold cursor-pointer"
                  >
                    {qrResult.text}
                  </button>
                </div>
              ) : (
                qrResult.text
              )}
            </div>
          )}
        </div>

        {/* In-OS Windows File Picker Modal */}
        {qrPickerOpen && (
          <div
            onClick={() => setQrPickerOpen(false)}
            className="absolute inset-0 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4 z-20"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xl h-80 rounded-lg bg-[#202020] border border-white/20 shadow-2xl flex flex-col overflow-hidden animate-window-open"
            >
              <div className="h-9 px-3.5 bg-[#2a2a2a] border-b border-white/10 flex items-center justify-between text-xs text-white">
                <span>Open — Select an image</span>
                <button
                  type="button"
                  onClick={() => setQrPickerOpen(false)}
                  className="p-1 rounded hover:bg-white/10 text-slate-300"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex-1 flex min-h-0">
                <div className="w-40 border-r border-white/10 bg-[#1a1a1a] p-2 space-y-0.5">
                  {pickerFolders.map((folder) => (
                    <button
                      key={folder.id}
                      type="button"
                      onClick={() => {
                        sound.playClick();
                        setQrPickerFolderId(folder.id);
                        setQrStagedFile(null);
                      }}
                      className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded text-xs text-left cursor-default ${qrPickerFolderId === folder.id
                        ? 'bg-white/12 text-white'
                        : 'text-slate-300 hover:bg-white/5'
                        }`}
                    >
                      <Folder className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      <span className="truncate">{folder.name}</span>
                    </button>
                  ))}
                </div>

                <div className="flex-1 p-3 overflow-y-auto bg-[#161616]">
                  {baseFiles.length === 0 && extraDesktopFiles.length === 0 ? (
                    <div className="h-full flex items-center justify-center text-xs text-slate-500">
                      No images in this folder
                    </div>
                  ) : (
                    <div className="space-y-1">
                      {baseFiles.map((file) => {
                        const isSelected = qrStagedFile?.file.id === file.id;
                        return (
                          <button
                            key={file.id}
                            type="button"
                            onClick={() => {
                              sound.playClick();
                              setQrStagedFile({ file });
                            }}
                            onDoubleClick={() => {
                              setQrStagedFile(null);
                              handleSelectQrImage(file);
                            }}
                            className={`w-full flex items-center justify-between px-3 py-2 rounded text-left cursor-default border ${isSelected
                              ? 'bg-sky-500/20 border-sky-400/50'
                              : 'border-transparent hover:bg-white/10'
                              }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <ImageIcon className="w-4 h-4 text-sky-400 shrink-0" />
                              <span className="text-xs text-slate-100 truncate">{file.name}</span>
                            </div>
                            <span className="text-[10px] text-slate-400">{file.size}</span>
                          </button>
                        );
                      })}
                      {extraDesktopFiles.map(({ file, photo }) => {
                        const isSelected = qrStagedFile?.file.id === file.id;
                        return (
                          <button
                            key={file.id}
                            type="button"
                            onClick={() => {
                              sound.playClick();
                              setQrStagedFile({ file, photo });
                            }}
                            onDoubleClick={() => {
                              setQrStagedFile(null);
                              handleSelectQrImage(file, photo);
                            }}
                            className={`w-full flex items-center justify-between px-3 py-2 rounded text-left cursor-default border ${isSelected
                              ? 'bg-sky-500/20 border-sky-400/50'
                              : 'border-transparent hover:bg-white/10'
                              }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <ImageIcon className="w-4 h-4 text-sky-400 shrink-0" />
                              <span className="text-xs text-slate-100 truncate">{file.name}</span>
                            </div>
                            <span className="text-[10px] text-slate-400">{file.size}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              {/* Windows Open File Dialog Footer */}
              <div className="h-11 px-3.5 bg-[#242424] border-t border-white/10 flex items-center justify-between gap-3 shrink-0">
                <div className="text-[11px] text-slate-400 truncate">
                  {qrStagedFile ? `Selected: ${qrStagedFile.file.name}` : 'Click a file, then click Open'}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setQrStagedFile(null);
                      setQrPickerOpen(false);
                    }}
                    className="px-3 py-1 rounded bg-white/10 hover:bg-white/15 text-xs text-slate-200 cursor-default"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={!qrStagedFile}
                    onClick={() => {
                      if (!qrStagedFile) return;
                      const { file, photo } = qrStagedFile;
                      setQrStagedFile(null);
                      handleSelectQrImage(file, photo);
                    }}
                    className="px-3.5 py-1 rounded bg-sky-600 hover:bg-sky-500 disabled:opacity-40 text-xs font-medium text-white cursor-default"
                  >
                    Open
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  const showNewsCookieBanner =
    matchedPage?.kind === 'news' && !cookieAccepted && !cookieDismissedTabs[activeTab.id];

  const renderNewsPage = () => (
    <div className="relative h-full overflow-y-auto bg-[#121212] flex flex-col justify-between">
      <div className="w-full max-w-6xl mx-auto px-6 sm:px-10 py-8 space-y-6">
        <div className="border-b border-white/10 pb-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Newspaper className="w-7 h-7 text-sky-400" />
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                Harbor Herald
              </h1>
              <p className="text-[11px] text-slate-400">
                Independent Local Journalism • harborherald.com
              </p>
            </div>
          </div>
          <span className="text-xs text-slate-400 hidden sm:inline">
            Dec 15 • Morning Edition
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main News Column */}
          <div className="lg:col-span-2 space-y-5">
            {/* Big Lead Story */}
            <article className="space-y-3.5 rounded-xl bg-gradient-to-br from-rose-950/35 via-white/[0.04] to-white/[0.02] border border-rose-500/30 p-6">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded bg-rose-500 text-white text-[10px] font-bold uppercase tracking-wider">
                  Breaking News
                </span>
                <span className="text-[11px] text-rose-300 font-medium">
                  Missing Person Alert
                </span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-white leading-tight">
                Oakridge High Student Missing Since Last Night; Police Search North Harbor Area
              </h2>
              <p className="text-xs text-slate-400">
                Dec 15, 7:40 AM • Harbor Metro Desk • By Sarah Jenkins
              </p>
              <p className="text-sm text-slate-200 leading-relaxed">
                Harbor Police have issued an urgent appeal after 17-year-old{' '}
                <span className="font-semibold text-white">Maya Lin</span> failed to return
                home last night following an evening walk near Oak Street and North Harbor
                Road. Witnesses reported seeing a dark sedan pull up along the curb shortly
                before 10:30 PM.
              </p>
              <p className="text-sm text-slate-300 leading-relaxed">
                Authorities say her personal laptop was recovered on the sidewalk near the
                intersection, and investigators are asking anyone with porch camera footage,
                messages, or knowledge of a suspect in the neighborhood to submit an SOS Emergency
                Report immediately.
              </p>
            </article>

            {/* More Local News Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <article className="rounded-xl bg-white/5 border border-white/10 p-5 space-y-2">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-amber-400">
                  City Utilities
                </span>
                <h3 className="text-base font-semibold text-white leading-snug">
                  Streetlight Maintenance Along Oak &amp; North Harbor
                </h3>
                <p className="text-[11px] text-slate-400">Dec 14 • Transit &amp; Public Works</p>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Scheduled electrical work affected exterior street lighting near the Oak Street
                  corridor between 10:00 PM and 5:00 AM. Route 14 buses continue normal service.
                </p>
              </article>

              <article className="rounded-xl bg-white/5 border border-white/10 p-5 space-y-2">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-emerald-400">
                  Community
                </span>
                <h3 className="text-base font-semibold text-white leading-snug">
                  Harbor Pier Winter Market Sees Record Weekend Turnout
                </h3>
                <p className="text-[11px] text-slate-400">Dec 14 • Local Business</p>
                <p className="text-xs text-slate-300 leading-relaxed">
                  More than forty local artisans, bakeries, and acoustic performers filled Pier 3
                  despite brisk coastal temperatures and evening fog.
                </p>
              </article>

              <article className="rounded-xl bg-white/5 border border-white/10 p-5 space-y-2">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-sky-400">
                  Schools &amp; Arts
                </span>
                <h3 className="text-base font-semibold text-white leading-snug">
                  Oakridge High Winter Art Showcase Opens This Friday
                </h3>
                <p className="text-[11px] text-slate-400">Dec 13 • Education Desk</p>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Senior studio students will display oil, acrylic, and digital photography works in
                  the main atrium from 5:00 PM to 8:30 PM.
                </p>
              </article>

              <article className="rounded-xl bg-white/5 border border-white/10 p-5 space-y-2">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-violet-400">
                  Technology
                </span>
                <h3 className="text-base font-semibold text-white leading-snug">
                  Student Builders Demo Privacy &amp; QR Tools at Civic Hackathon
                </h3>
                <p className="text-[11px] text-slate-400">Dec 13 • Harbor Tech</p>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Teams from Oakridge and Harbor Prep unveiled lightweight browser utilities,
                  including offline image analyzers and campus study helpers.
                </p>
              </article>
            </div>
          </div>

          {/* Right Sidebar */}
          <aside className="space-y-4">
            {/* Square SOS / Report Crimes Banner */}
            <div className="aspect-square max-w-[280px] rounded-xl bg-gradient-to-br from-rose-950/90 via-[#1f1216] to-[#141418] border border-rose-500/40 p-5 flex flex-col justify-between shadow-lg">
              <div className="space-y-2.5">
                <div className="w-10 h-10 rounded-lg bg-rose-500/20 border border-rose-400/30 flex items-center justify-center">
                  <ShieldAlert className="w-5 h-5 text-rose-400" />
                </div>
                <div className="text-[10px] font-bold uppercase tracking-widest text-rose-400">
                  Harbor PD • Public Safety
                </div>
                <h3 className="text-lg font-bold text-white leading-snug">
                  Report Crimes &amp; SOS Support
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Have urgent information about a missing person, abduction, or active threat?
                  File a direct emergency dispatch report.
                </p>
              </div>

              <button
                type="button"
                onClick={(e) => {
                  if (e.ctrlKey || e.metaKey) openInNewTab('https://sos.harborpd.gov');
                  else navigateTab('https://sos.harborpd.gov');
                }}
                className="w-full py-2.5 px-3 rounded-lg bg-rose-600 hover:bg-rose-500 text-xs font-semibold text-white flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <AlertTriangle className="w-3.5 h-3.5" />
                sos.harborpd.gov
              </button>
            </div>

            <div className="rounded-xl bg-white/5 border border-white/10 p-5 space-y-3">
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                City Briefs
              </div>
              <div className="border-b border-white/10 pb-2.5">
                <div className="text-xs font-medium text-white">Oakridge Winter Finals Week</div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  Library hours extended until 9:00 PM through Friday.
                </div>
              </div>
              <div className="border-b border-white/10 pb-2.5">
                <div className="text-xs font-medium text-white">Coastal Fog Advisory</div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  Low visibility expected near harbor roads after 11 PM.
                </div>
              </div>
              <div>
                <div className="text-xs font-medium text-white">Route 14 Holiday Schedule</div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  Evening buses running every 20 minutes along North Harbor Rd.
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>

      {showNewsCookieBanner && (
        <div className="sticky bottom-0 left-0 right-0 bg-[#1c1c1c]/95 backdrop-blur-xl border-t border-white/15 px-6 sm:px-10 py-4 shadow-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 animate-window-open">
          <div className="text-xs text-slate-200 leading-relaxed max-w-3xl">
            <span className="font-semibold text-white">This site uses cookies.</span> Accept
            cookies to continue with personalized local news preferences.
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                setCookieDismissedTabs((prev) => ({ ...prev, [activeTab.id]: true }));
              }}
              className="px-3.5 py-1.5 rounded-md bg-white/10 hover:bg-white/15 text-xs text-slate-200 cursor-pointer"
            >
              Reject
            </button>
            <button
              type="button"
              onClick={() => {
                sound.playUnlock();
                setCookieAccepted(true);
                setCookieDismissedTabs((prev) => ({ ...prev, [activeTab.id]: true }));
                onAcceptCookie?.();
              }}
              className="px-4 py-1.5 rounded-md bg-amber-500 hover:bg-amber-400 text-xs font-semibold text-slate-950 cursor-pointer"
            >
              Accept Cookies
            </button>
          </div>
        </div>
      )}
    </div>
  );

  const handleSosSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanVictim = sosVictimName.trim().toLowerCase().replace(/\s+/g, ' ');
    const cleanSuspect = sosSuspectName.trim().toLowerCase().replace(/\s+/g, ' ');
    const cleanAddr = sosAddress.trim().toLowerCase().replace(/[^a-z0-9\s]/g, ' ');
    const victimOk = cleanVictim.includes('maya') && cleanVictim.includes('lin');
    const suspectOk = cleanSuspect.includes('julian') && cleanSuspect.includes('vance');
    const addrOk =
      cleanAddr.includes('418') &&
      cleanAddr.includes('harbor') &&
      (cleanAddr.includes('north') || /\bn\b/.test(cleanAddr));
    const typeOk = sosType === 'kidnapping' || sosType === 'missing';
    const urgencyOk = sosUrgency === 'critical' || sosUrgency === 'high';

    if (victimOk && suspectOk && addrOk && typeOk && urgencyOk) {
      sound.playUnlock();
      setSosFeedback(null);
      onTriggerEnding?.();
      return;
    }

    sound.playClick();
    const thoughts = [
      "I don't think these details are right... I should double-check the clues before sending.",
      'Maybe some of the details are wrong. Let me verify the suspect name and address on the laptop.',
      "Maybe I'm rushing things here — something doesn't match what I found.",
    ];
    setSosFeedback(thoughts[sosAttempts % thoughts.length]);
    setSosAttempts((c) => c + 1);
  };

  const renderSosPage = () => (
    <div className="h-full overflow-y-auto bg-[#0f1116] text-slate-200 p-6 sm:p-10">
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="flex items-center gap-3 border-b border-white/10 pb-4">
          <div className="w-11 h-11 rounded-xl bg-rose-500/15 border border-rose-500/35 flex items-center justify-center shrink-0">
            <ShieldAlert className="w-6 h-6 text-rose-400" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-white">
              Harbor PD — SOS Emergency Dispatch
            </h1>
            <p className="text-xs text-slate-400 font-mono">
              https://sos.harborpd.gov • Priority Tip &amp; Rescue Portal
            </p>
          </div>
        </div>

        <form
          onSubmit={handleSosSubmit}
          className="rounded-xl bg-white/[0.04] border border-white/10 p-6 space-y-4 shadow-xl"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-300">
                Victim Name
              </label>
              <input
                type="text"
                value={sosVictimName}
                onChange={(e) => setSosVictimName(e.target.value)}
                placeholder="Missing person's full name..."
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#161922] border border-white/15 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-rose-400"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-300">
                Suspect Name
              </label>
              <input
                type="text"
                value={sosSuspectName}
                onChange={(e) => setSosSuspectName(e.target.value)}
                placeholder="Suspect's full name..."
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#161922] border border-white/15 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-rose-400"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-300">
              Location / Address
            </label>
            <input
              type="text"
              value={sosAddress}
              onChange={(e) => setSosAddress(e.target.value)}
              placeholder="Street address, apartment, or location..."
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#161922] border border-white/15 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-rose-400"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-300">
                Type of Emergency
              </label>
              <select
                value={sosType}
                onChange={(e) => setSosType(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#161922] border border-white/15 text-sm text-white focus:outline-none focus:border-rose-400"
              >
                <option value="">Select emergency type...</option>
                <option value="kidnapping">Kidnapping / Abduction</option>
                <option value="missing">Missing Person</option>
                <option value="stalking">Stalking / Harassment</option>
                <option value="trespassing">Suspicious Activity / Trespassing</option>
                <option value="medical">Medical Emergency</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-300">
                Urgency Level
              </label>
              <select
                value={sosUrgency}
                onChange={(e) => setSosUrgency(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#161922] border border-white/15 text-sm text-white focus:outline-none focus:border-rose-400"
              >
                <option value="">Select urgency...</option>
                <option value="critical">Critical — Immediate Danger</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-300">
              Additional Details (Optional)
            </label>
            <textarea
              rows={3}
              value={sosNotes}
              onChange={(e) => setSosNotes(e.target.value)}
              placeholder="Any additional context for responders..."
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#161922] border border-white/15 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-rose-400 resize-none"
            />
          </div>

          {sosFeedback && (
            <div className="rounded-lg bg-amber-500/10 border border-amber-400/30 px-4 py-3 text-xs text-amber-200 italic">
              &ldquo;{sosFeedback}&rdquo;
            </div>
          )}

          <button
            type="submit"
            className="w-full py-3 rounded-lg bg-rose-600 hover:bg-rose-500 text-sm font-semibold text-white flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Send className="w-4 h-4" />
            Send SOS Emergency Report
          </button>
        </form>
      </div>
    </div>
  );

  const renderContent = () => {
    if (activeTab.url === HOME_URL) {
      return (
        <div className="h-full flex flex-col items-center justify-center p-8 bg-[#181818]">
          <div className="w-full max-w-xl space-y-6 text-center -mt-10">
            <div className="flex items-center justify-center gap-3">
              <Globe className="w-10 h-10 text-sky-400" />
              <span className="text-3xl font-semibold text-white tracking-tight">Browser</span>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                navigateTab(urlInput);
              }}
              className="flex items-center gap-3 px-5 py-3 rounded-full bg-[#242424] border border-white/15 focus-within:border-sky-400 shadow-xl"
            >
              <Search className="w-4 h-4 text-slate-400 shrink-0" />
              <input
                type="text"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="Search or enter web address"
                className="w-full bg-transparent text-sm text-white placeholder-slate-400 focus:outline-none"
              />
            </form>
          </div>
        </div>
      );
    }

    if (!wifiConnected) {
      return (
        <div className="h-full flex flex-col items-center justify-center p-8 bg-[#141414] text-center">
          <div className="max-w-md space-y-3">
            <div className="w-14 h-14 rounded-full bg-white/5 border border-white/10 flex items-center justify-center mx-auto mb-2">
              <WifiOff className="w-7 h-7 text-slate-400" />
            </div>
            <h2 className="text-lg font-semibold text-white">You&apos;re not connected</h2>
            <p className="text-xs text-slate-400 leading-relaxed">
              No internet connection. Reconnect to Wi-Fi in the taskbar to load this page.
            </p>
          </div>
        </div>
      );
    }

    if (matchedPage?.kind === 'news') return renderNewsPage();
    if (matchedPage?.kind === 'mail') return renderMailApp();
    if (matchedPage?.kind === 'social') return renderSocialApp();
    if (matchedPage?.kind === 'qr') return renderQrApp();
    if (matchedPage?.kind === 'portfolio') return renderPortfolioPage();
    if (matchedPage?.kind === 'sos') return renderSosPage();

    // 404 Page for any unknown URL
    return (
      <div className="h-full flex flex-col items-center justify-center p-8 bg-[#141414] text-center">
        <div className="max-w-md space-y-3">
          <div className="text-5xl font-bold text-slate-600">404</div>
          <h2 className="text-lg font-semibold text-white">This site can&apos;t be reached</h2>
          <p className="text-xs text-slate-400 leading-relaxed">
            <span className="font-mono text-slate-300">{activeTab.url}</span> could not be found.
            Check the address and try again.
          </p>
          <button
            type="button"
            onClick={() => navigateTab(HOME_URL)}
            className="mt-2 px-4 py-1.5 rounded-md bg-sky-600 hover:bg-sky-500 text-xs font-medium text-white cursor-pointer"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col h-full text-slate-200 bg-[#181818]">
      {/* Tab Strip */}
      <div className="flex items-center gap-1 px-2 pt-2 bg-[#111111] border-b border-white/10 overflow-x-auto">
        {tabs.map((tab) => {
          const active = tab.id === activeTab.id;
          return (
            <div
              key={tab.id}
              onClick={() => handleSelectTab(tab)}
              className={`group flex items-center justify-between gap-2 px-3 py-1.5 rounded-t-lg text-xs min-w-[120px] max-w-[190px] transition-colors cursor-default ${active
                ? 'bg-[#202020] text-white border-t border-x border-white/10'
                : 'text-slate-400 hover:bg-white/5'
                }`}
            >
              <span className="truncate">{tab.title}</span>
              <button
                type="button"
                onClick={(e) => handleCloseTab(tab.id, e)}
                className="p-0.5 rounded hover:bg-white/15 text-slate-400 hover:text-white opacity-75 group-hover:opacity-100"
                title="Close tab"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          );
        })}

        <button
          type="button"
          onClick={handleNewTab}
          className="p-1.5 rounded-md hover:bg-white/10 text-slate-400 hover:text-white shrink-0 cursor-default"
          title="New tab"
        >
          <Plus className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Navigation + Address Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          navigateTab(urlInput);
        }}
        className="flex items-center gap-1.5 px-3 py-2 bg-[#202020] border-b border-white/10"
      >
        <button
          type="button"
          onClick={() => navigateTab(HOME_URL)}
          className="p-1.5 rounded-md hover:bg-white/10 text-slate-400 cursor-default"
          title="Home"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => sound.playClick()}
          className="p-1.5 rounded-md hover:bg-white/10 text-slate-500 cursor-default"
          title="Forward"
        >
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={handleRefresh}
          className="p-1.5 rounded-md hover:bg-white/10 text-slate-400 cursor-default"
          title="Refresh"
        >
          <RotateCw className="w-3.5 h-3.5" />
        </button>

        <div className="flex-1 flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#141414] border border-white/10 focus-within:border-sky-400/60 text-xs">
          <Lock className="w-3 h-3 text-slate-400 shrink-0" />
          <input
            type="text"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder="Search or enter web address"
            className="w-full bg-transparent text-slate-100 placeholder-slate-500 focus:outline-none"
          />
        </div>

        <div className="relative">
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              setHistoryOpen((o) => !o);
            }}
            className={`p-1.5 rounded-md hover:bg-white/10 cursor-default ${historyOpen ? 'bg-white/10 text-sky-400' : 'text-slate-400'
              }`}
            title="History"
          >
            <History className="w-3.5 h-3.5" />
          </button>

          {historyOpen && (
            <div className="absolute right-0 top-9 w-80 max-h-80 rounded-lg bg-[#242424] border border-white/15 shadow-2xl z-30 flex flex-col overflow-hidden animate-window-open">
              <div className="px-3.5 py-2.5 border-b border-white/10 flex items-center justify-between">
                <span className="text-xs font-semibold text-white">History</span>
                {history.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      setHistory([]);
                    }}
                    className="text-[11px] text-slate-400 hover:text-white cursor-pointer"
                  >
                    Clear
                  </button>
                )}
              </div>
              <div className="overflow-y-auto flex-1 divide-y divide-white/5">
                {history.length === 0 ? (
                  <div className="py-8 text-center text-xs text-slate-500">
                    No browsing history yet
                  </div>
                ) : (
                  history.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={(e) => {
                        if (e.ctrlKey || e.metaKey) openInNewTab(item.url);
                        else navigateTab(item.url);
                      }}
                      className="w-full px-3.5 py-2 text-left hover:bg-white/5 flex items-center justify-between gap-2 cursor-pointer"
                    >
                      <div className="min-w-0">
                        <div className="text-xs text-slate-100 truncate">{item.title}</div>
                        <div className="text-[10px] text-slate-400 truncate font-mono">
                          {item.url}
                        </div>
                      </div>
                      <span className="text-[10px] text-slate-500 shrink-0">
                        {item.visitedAt}
                      </span>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </form>

      {/* Page Body */}
      <div
        onClick={() => {
          if (historyOpen) setHistoryOpen(false);
        }}
        className="flex-1 min-h-0 overflow-hidden"
      >
        {renderContent()}
      </div>
    </div>
  );
};
