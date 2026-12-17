import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  FileWarning,
  Globe,
  Inbox,
  Lock,
  Mail,
  Newspaper,
  Plus,
  RotateCw,
  Search,
  Send,
  Trash2,
  WifiOff,
  X,
} from 'lucide-react';
import { INITIAL_BROWSER_PAGES, INITIAL_EMAILS } from '../../data/caseData';
import type { EmailMessage } from '../../types/os';
import { sound } from '../../utils/sound';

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
  onAcceptCookie?: () => void;
}

export const BrowserApp: React.FC<BrowserAppProps> = ({
  wifiConnected,
  onAcceptCookie,
}) => {
  const [tabs, setTabs] = useState<TabItem[]>([
    { id: 'tab-1', url: HOME_URL, title: 'New Tab' },
  ]);
  const [activeTabId, setActiveTabId] = useState<string>('tab-1');
  const [urlInput, setUrlInput] = useState<string>('');
  const [mailFolder, setMailFolder] = useState<EmailMessage['folder']>('inbox');
  const [selectedEmailId, setSelectedEmailId] = useState<string | null>(null);
  const [cookieDismissedTabs, setCookieDismissedTabs] = useState<Record<string, boolean>>({});
  const [cookieAccepted, setCookieAccepted] = useState(false);

  const activeTab = tabs.find((t) => t.id === activeTabId) || tabs[0];

  const navigateTab = (rawUrl: string) => {
    sound.playClick();
    const normalized = normalizeUrl(rawUrl);
    const title = resolveTitle(normalized);
    setTabs((prev) =>
      prev.map((t) => (t.id === activeTab.id ? { ...t, url: normalized, title } : t))
    );
    setUrlInput(normalized === HOME_URL ? '' : normalized);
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
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs cursor-pointer ${
                mailFolder === f.id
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
                  className={`w-full text-left p-3.5 transition-colors cursor-pointer ${
                    active ? 'bg-sky-500/15' : 'hover:bg-white/5'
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
              <pre className="text-sm text-slate-200 whitespace-pre-wrap font-sans leading-relaxed">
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
              <p className="text-[11px] text-slate-400">Independent Local Journalism • harborherald.com</p>
            </div>
          </div>
          <span className="text-xs text-slate-400 hidden sm:inline">Dec 14 • Evening Edition</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <article className="lg:col-span-2 space-y-4 rounded-xl bg-white/5 border border-white/10 p-6">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-rose-400">
              Local Advisory
            </span>
            <h2 className="text-xl sm:text-2xl font-semibold text-white leading-snug">
              Streetlight Maintenance Along Oak &amp; North Harbor
            </h2>
            <p className="text-xs text-slate-400">Updated Dec 14 • City Transit &amp; Utilities</p>
            <p className="text-sm text-slate-300 leading-relaxed">
              Scheduled electrical work will affect exterior street lighting near the Oak Street bus
              corridor and North Harbor blocks between 10:00 PM and 5:00 AM. Residents walking late
              are advised to use main intersections.
            </p>
            <p className="text-sm text-slate-400 leading-relaxed">
              Public transit along Route 14 continues normal evening service, with temporary detour
              signage posted near Harbor Pier.
            </p>
          </article>

          <aside className="space-y-4">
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
              <div>
                <div className="text-xs font-medium text-white">Coastal Fog Advisory</div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  Low visibility expected near harbor roads after 11 PM.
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
              No internet connection. Reconnect to <span className="text-slate-200 font-medium">Home_WiFi</span> in the taskbar to load this page.
            </p>
          </div>
        </div>
      );
    }

    if (matchedPage?.kind === 'news') return renderNewsPage();
    if (matchedPage?.kind === 'mail') return renderMailApp();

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
              className={`group flex items-center justify-between gap-2 px-3 py-1.5 rounded-t-lg text-xs min-w-[120px] max-w-[190px] transition-colors cursor-default ${
                active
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
      </form>

      {/* Page Body */}
      <div className="flex-1 min-h-0 overflow-hidden">{renderContent()}</div>
    </div>
  );
};
