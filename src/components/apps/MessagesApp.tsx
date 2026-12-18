import React, { useState } from 'react';
import { Send } from 'lucide-react';
import { INITIAL_CHATS } from '../../data/caseData';
import type { ChatThread } from '../../types/os';
import { sound } from '../../utils/sound';

interface MessagesAppProps {
  readThreadIds: string[];
  onMarkThreadRead: (id: string) => void;
}

export const MessagesApp: React.FC<MessagesAppProps> = ({
  readThreadIds,
  onMarkThreadRead,
}) => {
  const [threads, setThreads] = useState<ChatThread[]>(INITIAL_CHATS);
  const [activeId, setActiveId] = useState<string>(INITIAL_CHATS[0].id);
  const [draft, setDraft] = useState('');

  const activeThread = threads.find((t) => t.id === activeId) || threads[0];

  const handleSelectThread = (id: string) => {
    sound.playClick();
    setActiveId(id);
    onMarkThreadRead(id);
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
    <div className="flex h-full text-slate-200 bg-[#191919]">
      {/* Contacts Sidebar */}
      <div className="w-64 sm:w-72 md:w-80 shrink-0 border-r border-white/10 bg-[#202020] flex flex-col">
        <div className="px-4 py-3.5 border-b border-white/10">
          <span className="text-base font-semibold text-white">Messages</span>
        </div>

        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {threads.map((thread) => {
            const active = thread.id === activeThread.id;
            return (
              <button
                key={thread.id}
                type="button"
                onClick={() => handleSelectThread(thread.id)}
                className={`w-full flex items-center gap-3 p-3 rounded-lg text-left transition-colors cursor-default ${
                  active ? 'bg-white/10' : 'hover:bg-white/5'
                }`}
              >
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold text-white shrink-0"
                  style={{ backgroundColor: thread.avatarColor }}
                >
                  {thread.contactName
                    .split(' ')
                    .map((n) => n[0])
                    .join('')
                    .slice(0, 2)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-white truncate">
                      {thread.contactName}
                    </span>
                    <span className="text-[11px] text-slate-400 shrink-0">{thread.lastActive}</span>
                  </div>
                  <div className="flex items-center justify-between mt-0.5 gap-2">
                    <span className="text-xs text-slate-400 truncate">
                      {thread.messages[thread.messages.length - 1]?.text}
                    </span>
                    {thread.unread > 0 && !readThreadIds.includes(thread.id) && (
                      <span className="px-1.5 py-0.5 rounded-full bg-[#0078d4] text-[10px] font-semibold text-white shrink-0">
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
      <div className="flex-1 flex flex-col min-w-0 bg-[#141414]">
        <div className="h-14 px-5 border-b border-white/10 flex items-center justify-between bg-[#1c1c1c] shrink-0">
          <div>
            <div className="text-sm font-semibold text-white">{activeThread.contactName}</div>
            <div className="text-xs text-slate-400">{activeThread.status}</div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-5 sm:px-8 py-5 space-y-3.5">
          {activeThread.messages.map((msg) => {
            const isOwner = msg.sender === 'owner';
            return (
              <React.Fragment key={msg.id}>
                {msg.dateLabel && (
                  <div className="flex justify-center my-3">
                    <span className="px-3 py-1 rounded-full bg-white/5 text-xs text-slate-400">
                      {msg.dateLabel}
                    </span>
                  </div>
                )}
                <div className={`flex ${isOwner ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`max-w-[78%] sm:max-w-lg rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                      isOwner
                        ? 'bg-[#0078d4] text-white rounded-br-sm'
                        : 'bg-[#262626] text-slate-100 border border-white/10 rounded-bl-sm'
                    }`}
                  >
                    {msg.imageUrl && (
                      <div className="mb-2 rounded-lg overflow-hidden border border-white/15 bg-white">
                        <img src={msg.imageUrl} alt="" className="w-full max-w-[260px] block" />
                      </div>
                    )}
                    <div className="whitespace-pre-wrap">{msg.text}</div>
                    <div
                      className={`text-[11px] mt-1 ${
                        isOwner ? 'text-sky-100/75 text-right' : 'text-slate-400'
                      }`}
                    >
                      {msg.time}
                    </div>
                  </div>
                </div>
              </React.Fragment>
            );
          })}
        </div>

        <form
          onSubmit={handleSend}
          className="p-3.5 border-t border-white/10 bg-[#1c1c1c] flex items-center gap-2.5 shrink-0"
        >
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={`Message ${activeThread.contactName}`}
            className="flex-1 px-4 py-2.5 rounded-full bg-[#121212] border border-white/10 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-sky-400"
          />
          <button
            type="submit"
            className="p-2.5 rounded-full bg-[#0078d4] hover:bg-[#106ebe] text-white transition-colors cursor-default"
            title="Send"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
