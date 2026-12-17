import React, { useState } from 'react';
import { BookHeart } from 'lucide-react';
import { sound } from '../../utils/sound';

interface DiaryEntry {
  id: string;
  date: string;
  mood: string;
  title: string;
  body: string;
}

const DIARY_ENTRIES: DiaryEntry[] = [
  {
    id: 'd-9',
    date: 'Dec 14 • 10:18 PM',
    mood: 'Uneasy',
    title: 'Maybe I’m just overthinking?',
    body: `Chloe keeps telling me to send that draft email to the police, and maybe she's right. I saw that same grey sedan near the corner store again on my walk back. Every time I look behind me, he slows down or pretends to check his phone.\n\nI wrote out the draft in my school email just in case, but I didn't hit send. What if he just lives on my street and I'm making a huge deal out of nothing? Still... I'm locking my doors early tonight.`,
  },
  {
    id: 'd-8',
    date: 'Dec 13 • 9:40 PM',
    mood: 'Tired',
    title: 'Late library study + weird feeling',
    body: `Stayed at school until 6 finishing the AP Bio study guide. Walking down Oak Street felt extra dark because half the streetlights were flickering out.\n\nSaw the same guy across the street near the bus shelter. Didn't get a good look at his face because his hood was up. Put my headphones on with no music playing just so I could hear footsteps.`,
  },
  {
    id: 'd-7',
    date: 'Dec 12 • 11:05 PM',
    mood: 'Stressed',
    title: 'Art Club deadline & finals',
    body: `Finally finished painting the coastal waves canvas for Art Club! Ms. Alvarez loved it. Wish finals weren't right next week though—my brain is completely fried from pre-calc.\n\nAlso had to rewrite my history essay intro from scratch because the first draft sounded awful.`,
  },
  {
    id: 'd-6',
    date: 'Dec 11 • 8:30 PM',
    mood: 'Happy',
    title: 'Matcha with Chloe',
    body: `Met Chloe at Bean & Leaf after school. We barely studied—just talked for two hours and drank iced matcha. Needed that break so badly.\n\nOn the bus ride home I thought I saw someone staring at me from the back row, probably nothing.`,
  },
  {
    id: 'd-5',
    date: 'Dec 10 • 10:15 PM',
    mood: 'Annoyed',
    title: 'Spanish vocab & cold rain',
    body: `It poured all afternoon and I forgot my umbrella at home again. Mom lectured me for ten minutes about catching a cold.\n\nMemorized 40 Spanish flashcards for tomorrow's quiz. Really hoping winter break gets here fast.`,
  },
  {
    id: 'd-4',
    date: 'Dec 09 • 9:50 PM',
    mood: 'Restless',
    title: 'Weird car outside school',
    body: `Noticed a dull grey car parked near the side gate when we got out of Art Club today. The driver wasn't picking anyone up—he just sat there watching people leave. Might have been waiting for someone's sibling, idk.`,
  },
  {
    id: 'd-3',
    date: 'Dec 08 • 10:45 PM',
    mood: 'Calm',
    title: 'Finished The Secret History',
    body: `Read the last 80 pages under a blanket with tea. Amazing ending even though it's super dark. Added three more books to my 2026 reading list so I don't doomscroll all break.`,
  },
  {
    id: 'd-2',
    date: 'Dec 07 • 7:20 PM',
    mood: 'Cozy',
    title: 'Sunday reset',
    body: `Cleaned my desk, organized my School Notes folder, and downloaded a new wallpaper pack. Grandma called to ask if Sophia and I are coming over next Sunday. Feeling good about this week.`,
  },
  {
    id: 'd-1',
    date: 'Dec 06 • 8:10 PM',
    mood: 'Excited',
    title: 'Weekend movie night',
    body: `Watched two old thrillers with Dad while Mom made popcorn. Also beat Liam's Snake score (well, almost—got to 28 before hitting the wall).`,
  },
];

interface DiaryAppProps {
  unlocked: boolean;
}

export const DiaryApp: React.FC<DiaryAppProps> = ({ unlocked }) => {
  const [selectedId, setSelectedId] = useState(DIARY_ENTRIES[0].id);

  if (!unlocked) {
    return (
      <div className="relative h-full w-full bg-[#121216] overflow-hidden flex items-center justify-center select-none">
        {/* Blurred diary preview underneath */}
        <div className="absolute inset-0 opacity-15 blur-sm pointer-events-none p-8 flex gap-6">
          <div className="w-56 bg-white/10 rounded-xl h-full" />
          <div className="flex-1 bg-white/5 rounded-xl h-full" />
        </div>

        {/* Two Diagonal Metallic Chains */}
        <svg
          viewBox="0 0 800 500"
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full pointer-events-none"
        >
          <defs>
            <linearGradient id="chainMetal" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#94a3b8" />
              <stop offset="50%" stopColor="#475569" />
              <stop offset="100%" stopColor="#1e293b" />
            </linearGradient>
          </defs>
          {/* Diagonal Chain 1 (Top-Left to Bottom-Right) */}
          <line
            x1="-20"
            y1="-15"
            x2="820"
            y2="515"
            stroke="#0f172a"
            strokeWidth="22"
          />
          <line
            x1="-20"
            y1="-15"
            x2="820"
            y2="515"
            stroke="url(#chainMetal)"
            strokeWidth="14"
            strokeDasharray="24 8"
            strokeLinecap="round"
          />
          {/* Diagonal Chain 2 (Bottom-Left to Top-Right) */}
          <line
            x1="-20"
            y1="515"
            x2="820"
            y2="-15"
            stroke="#0f172a"
            strokeWidth="22"
          />
          <line
            x1="-20"
            y1="515"
            x2="820"
            y2="-15"
            stroke="url(#chainMetal)"
            strokeWidth="14"
            strokeDasharray="24 8"
            strokeLinecap="round"
          />
        </svg>

        {/* Center Red Padlock (Target for the Red Key!) */}
        <div
          data-diary-lock="true"
          className="relative z-10 flex flex-col items-center justify-center drop-shadow-[0_14px_28px_rgba(220,38,38,0.45)]"
        >
          <svg viewBox="0 0 96 112" className="w-24 h-28">
            <defs>
              <linearGradient id="redLockBody" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#f87171" />
                <stop offset="50%" stopColor="#dc2626" />
                <stop offset="100%" stopColor="#7f1d1d" />
              </linearGradient>
            </defs>
            {/* Shackle */}
            <path
              d="M28 46 V30 C28 16, 68 16, 68 30 V46"
              fill="none"
              stroke="#cbd5e1"
              strokeWidth="10"
              strokeLinecap="round"
            />
            {/* Red Lock Body */}
            <rect
              x="14"
              y="44"
              width="68"
              height="56"
              rx="10"
              fill="url(#redLockBody)"
              stroke="#fca5a5"
              strokeWidth="2"
            />
            {/* Keyhole */}
            <circle cx="48" cy="67" r="7" fill="#1e0707" />
            <path d="M44 71 L52 71 L54 86 L42 86 Z" fill="#1e0707" />
          </svg>
        </div>
      </div>
    );
  }

  const activeEntry =
    DIARY_ENTRIES.find((e) => e.id === selectedId) || DIARY_ENTRIES[0];

  return (
    <div className="flex h-full bg-[#191919] text-slate-200 animate-window-open">
      {/* Entries List */}
      <div className="w-64 shrink-0 border-r border-white/10 bg-[#202020] flex flex-col">
        <div className="px-4 py-3 border-b border-white/10 flex items-center gap-2">
          <BookHeart className="w-4 h-4 text-rose-400" />
          <span className="text-sm font-semibold text-white">Personal Diary</span>
        </div>

        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {DIARY_ENTRIES.map((entry) => {
            const active = entry.id === activeEntry.id;
            return (
              <button
                key={entry.id}
                type="button"
                onClick={() => {
                  sound.playClick();
                  setSelectedId(entry.id);
                }}
                className={`w-full text-left p-2.5 rounded-lg transition-colors cursor-default ${
                  active ? 'bg-white/10' : 'hover:bg-white/5'
                }`}
              >
                <div className="flex items-center justify-between text-[10px] text-slate-400">
                  <span>{entry.date}</span>
                  <span className="text-rose-300/80">{entry.mood}</span>
                </div>
                <div className="text-xs font-medium text-white truncate mt-0.5">
                  {entry.title}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Entry Reader */}
      <div className="flex-1 overflow-y-auto p-6 sm:p-10 bg-[#141414]">
        <div className="max-w-2xl space-y-4">
          <div className="border-b border-white/10 pb-3">
            <div className="flex items-center gap-3 text-xs text-slate-400 mb-1">
              <span>{activeEntry.date}</span>
              <span>•</span>
              <span className="px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-300 text-[11px]">
                {activeEntry.mood}
              </span>
            </div>
            <h1 className="text-xl font-semibold text-white">{activeEntry.title}</h1>
          </div>

          <pre className="whitespace-pre-wrap font-sans text-sm text-slate-200 leading-7">
            {activeEntry.body}
          </pre>
        </div>
      </div>
    </div>
  );
};
