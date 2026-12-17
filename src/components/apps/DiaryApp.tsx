import React, { useState } from 'react';
import { BookHeart, Lock } from 'lucide-react';
import { sound } from '../../utils/sound';

interface DiaryEntry {
  id: string;
  date: string;
  mood: string;
  title: string;
  body: string;
}

const DIARY_PIN = '1234';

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

export const DiaryApp: React.FC = () => {
  const [unlocked, setUnlocked] = useState(false);
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);
  const [selectedId, setSelectedId] = useState(DIARY_ENTRIES[0].id);

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin.trim() === DIARY_PIN) {
      sound.playUnlock();
      setUnlocked(true);
      setError(false);
    } else {
      sound.playError();
      setError(true);
      setPin('');
    }
  };

  if (!unlocked) {
    return (
      <div className="h-full flex flex-col items-center justify-center bg-[#181818] p-6 text-slate-200">
        <form onSubmit={handleUnlock} className="w-full max-w-xs space-y-4 text-center">
          <div className="w-12 h-12 rounded-full bg-rose-500/15 border border-rose-400/30 flex items-center justify-center mx-auto">
            <Lock className="w-5 h-5 text-rose-400" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-white">Personal Diary</h2>
            <p className="text-xs text-slate-400 mt-1">Enter PIN to read entries</p>
          </div>

          <input
            type="password"
            value={pin}
            onChange={(e) => {
              sound.playKeyTick();
              setPin(e.target.value);
            }}
            placeholder="PIN"
            autoFocus
            className="w-full px-3.5 py-2.5 rounded-lg bg-[#111111] border border-white/15 text-sm text-white text-center tracking-widest focus:outline-none focus:border-rose-400"
          />

          {error && <p className="text-xs text-rose-400">Incorrect PIN.</p>}

          <button
            type="submit"
            className="w-full py-2.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-xs font-semibold text-white transition-colors cursor-default"
          >
            Unlock Diary
          </button>
        </form>
      </div>
    );
  }

  const activeEntry =
    DIARY_ENTRIES.find((e) => e.id === selectedId) || DIARY_ENTRIES[0];

  return (
    <div className="flex h-full bg-[#191919] text-slate-200">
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
