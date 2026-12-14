import React, { useState } from 'react';
import { ArrowLeft, Globe, Lock, RotateCw } from 'lucide-react';
import { INITIAL_BROWSER_PAGES } from '../../data/caseData';
import { sound } from '../../utils/sound';

export const BrowserApp: React.FC = () => {
  const [activeUrl, setActiveUrl] = useState(INITIAL_BROWSER_PAGES[0].url);
  const [urlInput, setUrlInput] = useState(INITIAL_BROWSER_PAGES[0].url);

  const page =
    INITIAL_BROWSER_PAGES.find((p) => p.url === activeUrl) || INITIAL_BROWSER_PAGES[0];

  const navigate = (url: string) => {
    sound.playClick();
    setActiveUrl(url);
    setUrlInput(url);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const match = INITIAL_BROWSER_PAGES.find((p) =>
      p.url.toLowerCase().includes(urlInput.trim().toLowerCase())
    );
    if (match) {
      navigate(match.url);
    } else {
      sound.playError();
    }
  };

  return (
    <div className="flex flex-col h-full text-slate-200">
      {/* Tabs */}
      <div className="flex items-center gap-1 px-2 pt-2 bg-slate-900/90 border-b border-white/10">
        {INITIAL_BROWSER_PAGES.map((p) => {
          const active = p.url === page.url;
          return (
            <button
              key={p.url}
              type="button"
              onClick={() => navigate(p.url)}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-t-lg text-xs max-w-[180px] transition-colors cursor-pointer ${
                active
                  ? 'bg-slate-800 text-white border-t border-x border-white/10'
                  : 'text-slate-400 hover:bg-white/5'
              }`}
            >
              <span>{p.favicon}</span>
              <span className="truncate">{p.title}</span>
            </button>
          );
        })}
      </div>

      {/* Address bar */}
      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-2 px-3 py-2 bg-slate-800/80 border-b border-white/10"
      >
        <button
          type="button"
          onClick={() => navigate(INITIAL_BROWSER_PAGES[0].url)}
          className="p-1.5 rounded hover:bg-white/10 text-slate-400 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => sound.playClick()}
          className="p-1.5 rounded hover:bg-white/10 text-slate-400 cursor-pointer"
        >
          <RotateCw className="w-3.5 h-3.5" />
        </button>

        <div className="flex-1 flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-950/80 border border-white/10 text-xs">
          <Lock className="w-3 h-3 text-emerald-400 shrink-0" />
          <input
            type="text"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            className="w-full bg-transparent text-slate-200 focus:outline-none"
          />
        </div>
      </form>

      {/* Bookmarks Bar */}
      <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-900/60 border-b border-white/10 text-[11px] overflow-x-auto">
        <span className="text-slate-500 flex items-center gap-1 shrink-0">
          <Globe className="w-3 h-3" /> Bookmarks:
        </span>
        {INITIAL_BROWSER_PAGES.map((p) => (
          <button
            key={p.url}
            type="button"
            onClick={() => navigate(p.url)}
            className="px-2 py-0.5 rounded hover:bg-white/10 text-slate-300 shrink-0 cursor-pointer"
          >
            {p.favicon} {p.category}
          </button>
        ))}
      </div>

      {/* Page Body */}
      <div className="flex-1 overflow-y-auto p-6 bg-slate-950/70">
        <div
          className="max-w-2xl mx-auto"
          dangerouslySetInnerHTML={{ __html: page.bodyHtml }}
        />
      </div>
    </div>
  );
};
