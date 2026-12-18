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
    body: `Chloe keeps telling me to send that draft email to the police, and maybe she's right. I saw that same grey sedan near the corner store again on my walk back. Every time I look behind me, he slows down or pretends to check his phone by the curb.\n\nI tried taking the longer route past the bakery just to see if he would still follow, and two minutes later the exact same headlights turned onto my block. My hands were shaking so badly I almost dropped my keys at the front door.\n\nI wrote out the draft in my school email just in case, but I didn't hit send. What if he just lives on my street and I'm making a huge deal out of nothing? Still... I'm locking my doors early tonight and keeping my laptop close.`,
  },
  {
    id: 'd-8',
    date: 'Dec 13 • 9:40 PM',
    mood: 'Tired',
    title: 'Late library study + weird feeling',
    body: `Stayed at school until 6 finishing the AP Bio study guide with half the table asleep. Walking down Oak Street felt extra dark because half the streetlights were flickering out near the north corner.\n\nSaw the same guy across the street near the bus shelter. Didn't get a good look at his face because his hood was up and he kept his head down, but he stayed there until my bus pulled away. Put my headphones on with no music playing just so I could hear footsteps behind me.`,
  },
  {
    id: 'd-7',
    date: 'Dec 12 • 11:05 PM',
    mood: 'Stressed',
    title: 'Art Club deadline & finals',
    body: `Finally finished painting the coastal waves canvas for Art Club! Ms. Alvarez loved it and said she's putting it near the front entrance for the winter showcase. Wish finals weren't right next week though—my brain is completely fried from pre-calc.\n\nSpent some time on pulsefeed.co tonight, bookmarked cool things, art references, and random little tools people shared. Also had to rewrite my history essay intro from scratch because the first draft sounded awful.`,
  },
  {
    id: 'd-6',
    date: 'Dec 11 • 8:30 PM',
    mood: 'Happy',
    title: 'Matcha with Chloe',
    body: `Met Chloe at Bean & Leaf after school. We barely studied—just talked for two hours, complained about Mr. Davis's pop quizzes, and drank iced matcha by the window. Needed that break so badly.\n\nWe took a quick photo of our drinks before heading out. On the bus ride home I thought I saw someone staring at me from the back row, probably nothing, just tired eyes.`,
  },
  {
    id: 'd-5',
    date: 'Dec 10 • 10:15 PM',
    mood: 'Annoyed',
    title: 'Spanish vocab & cold rain',
    body: `It poured all afternoon and I forgot my umbrella at home again. My sneakers are still soaked and Mom lectured me for ten minutes about catching a cold before finals.\n\nMemorized 40 Spanish flashcards for tomorrow's quiz and made a fresh cup of peppermint tea to warm up. Really hoping winter break gets here fast so I can sleep past 7 AM.`,
  },
  {
    id: 'd-4',
    date: 'Dec 09 • 9:50 PM',
    mood: 'Restless',
    title: 'Weird car outside school',
    body: `Noticed a dull grey car parked near the side gate when we got out of Art Club today. The driver wasn't picking anyone up—he just sat there with the engine idling, watching people leave through the front courtyard.\n\nMight have been waiting for someone's sibling, idk, it just felt weirdly quiet inside that car. Tried to shake it off and listened to music all the way home.`,
  },
  {
    id: 'd-3',
    date: 'Dec 08 • 10:45 PM',
    mood: 'Calm',
    title: 'Finished The Secret History',
    body: `Read the last 80 pages under a blanket with chamomile tea. Amazing ending even though it's super dark—honestly can't stop thinking about the final chapter.\n\nAdded three more books to my 2026 reading list in Documents so I don't doomscroll all break. Checked my wishlist too and realized I still need new gel pens.`,
  },
  {
    id: 'd-2',
    date: 'Dec 07 • 7:20 PM',
    mood: 'Cozy',
    title: 'Sunday reset',
    body: `Cleaned my desk, organized my School Notes folder, and downloaded a new wallpaper pack so my desktop finally looks neat. Put fresh batteries in my desk lamp too.\n\nGrandma called to ask if Sophia and I are coming over next Sunday for lunch. Feeling good about this week as long as I stay on top of my bio notes.`,
  },
  {
    id: 'd-1',
    date: 'Dec 06 • 8:10 PM',
    mood: 'Excited',
    title: 'Weekend movie night',
    body: `Watched two old thrillers with Dad while Mom made stovetop popcorn with way too much butter. Tried guessing the plot twist twenty minutes in and actually got it right for once.\n\nAlso beat Liam's Snake score (well, almost—got to 28 before hitting the wall right at the corner).`,
  },
];

export const DiaryApp: React.FC = () => {
  const [selectedId, setSelectedId] = useState(DIARY_ENTRIES[0].id);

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
