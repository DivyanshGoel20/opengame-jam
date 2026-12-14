import React, { useState } from 'react';
import { Send, ShieldCheck } from 'lucide-react';
import { INITIAL_CHATS } from '../../data/caseData';
import type { ChatThread } from '../../types/os';
import { sound } from '../../utils/sound';

export const MessagesApp: React.FC = () => {
  const [threads, setThreads] = useState<ChatThread[]>(INITIAL_CHATS);
  const [activeId, setActiveId] = useState<string>(INITIAL_CHATS[0].id);
  const [draft, setDraft] = useState('');

  const activeThread = threads.find((t) => t.id === activeId) || threads[0];

  const handleSelectThread = (id: string) => {
    sound.playClick();
    setActiveId(id);
    setThreads((prev) => prev.map((t) => (t.id === id ? { ...t, unread: 0 } : t)));
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    sound.playClick();
    const newMsg = {
      id: `user-${Date.now()}`,
      sender: 'owner' as const,
      text: draft.trim(),
      time: 'Just now',
    };
    setThreads((prev) =>
      prev.map((t) =>
        t.id === activeThread.id ? { ...t, messages: [...t.messages, newMsg] } : t
      )
    );
    setDraft('');
  };

  return (
    <div className="flex h-full text-slate-200">
      {/* Contacts */}
      <div className="w-60 shrink-0 border-r border-white/10 bg-slate-900/70 flex flex-col">
        <div className="p-3 border-b border-white/10 flex items-center justify-between">
          <span className="text-xs font-semibold text-white">PulseChat</span>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 flex items-center gap-1">
            <ShieldCheck className="w-3 h-3" /> E2E
          </span>
        </div>

        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {threads.map((thread) => {
            const active = thread.id === activeThread.id;
            return (
              <button
                key={thread.id}
                type="button"
                onClick={() => handleSelectThread(thread.id)}
                className={`w-full flex items-center gap-2.5 p-2.5 rounded-xl text-left transition-colors cursor-pointer ${
                  active ? 'bg-sky-500/20 border border-sky-400/30' : 'hover:bg-white/5 border border-transparent'
                }`}
              >
                <div
                  className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0"
                  style={{ backgroundColor: thread.avatarColor }}
                >
                  {thread.contactName
                    .split(' ')
                    .map((n) => n[0])
                    .join('')}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-white truncate">
                      {thread.contactName}
                    </span>
                    <span className="text-[10px] text-slate-400">{thread.lastActive}</span>
                  </div>
                  <div className="flex items-center justify-between mt-0.5">
                    <span className="text-[11px] text-slate-400 truncate">
                      {thread.messages[thread.messages.length - 1]?.text}
                    </span>
                    {thread.unread > 0 && (
                      <span className="ml-1 px-1.5 py-0.2 rounded-full bg-rose-500 text-[10px] font-bold text-white">
                        {thread.unread}
                      </span>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Chat Thread */}
      <div className="flex-1 flex flex-col min-w-0 bg-slate-950/50">
        <div className="h-12 px-4 border-b border-white/10 flex items-center justify-between bg-slate-900/40">
          <div>
            <div className="text-xs font-semibold text-white">{activeThread.contactName}</div>
            <div className="text-[10px] text-slate-400">
              {activeThread.handle} • {activeThread.status}
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {activeThread.messages.map((msg) => {
            const isOwner = msg.sender === 'owner';
            return (
              <div key={msg.id} className={`flex ${isOwner ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[75%] rounded-2xl px-3.5 py-2 text-xs leading-relaxed ${
                    isOwner
                      ? 'bg-sky-600 text-white rounded-br-sm'
                      : 'bg-slate-800 text-slate-100 border border-white/10 rounded-bl-sm'
                  }`}
                >
                  <div>{msg.text}</div>
                  <div
                    className={`text-[10px] mt-1 ${
                      isOwner ? 'text-sky-100/70 text-right' : 'text-slate-400'
                    }`}
                  >
                    {msg.time}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <form
          onSubmit={handleSend}
          className="p-3 border-t border-white/10 bg-slate-900/40 flex items-center gap-2"
        >
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={`Message ${activeThread.contactName}...`}
            className="flex-1 px-3.5 py-2 rounded-full bg-slate-950 border border-white/15 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-400"
          />
          <button
            type="submit"
            className="p-2 rounded-full bg-sky-600 hover:bg-sky-500 text-white transition-colors cursor-pointer"
            title="Send"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </form>
      </div>
    </div>
  );
};
