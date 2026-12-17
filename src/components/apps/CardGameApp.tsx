import React, { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { sound } from '../../utils/sound';

interface CardItem {
  uid: number;
  pairId: string;
  rank: string;
  suit: '♠' | '♥' | '♦' | '♣';
  isRed: boolean;
  flipped: boolean;
  matched: boolean;
}

const DECK_PAIRS: Omit<CardItem, 'uid' | 'flipped' | 'matched'>[] = [
  { pairId: 'A-spade', rank: 'A', suit: '♠', isRed: false },
  { pairId: 'K-heart', rank: 'K', suit: '♥', isRed: true },
  { pairId: 'Q-diamond', rank: 'Q', suit: '♦', isRed: true },
  { pairId: 'J-club', rank: 'J', suit: '♣', isRed: false },
  { pairId: '10-heart', rank: '10', suit: '♥', isRed: true },
  { pairId: '7-spade', rank: '7', suit: '♠', isRed: false },
];

function createShuffledDeck(): CardItem[] {
  const doubled = [...DECK_PAIRS, ...DECK_PAIRS].map((c, idx) => ({
    ...c,
    uid: idx,
    flipped: false,
    matched: false,
  }));
  for (let i = doubled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [doubled[i], doubled[j]] = [doubled[j], doubled[i]];
  }
  return doubled;
}

export const CardGameApp: React.FC = () => {
  const [cards, setCards] = useState<CardItem[]>(() => createShuffledDeck());
  const [selectedUids, setSelectedUids] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [locked, setLocked] = useState(false);

  const handleRestart = () => {
    sound.playClick();
    setCards(createShuffledDeck());
    setSelectedUids([]);
    setMoves(0);
    setLocked(false);
  };

  const handleFlip = (uid: number) => {
    if (locked) return;
    const card = cards.find((c) => c.uid === uid);
    if (!card || card.flipped || card.matched) return;

    sound.playClick();
    const nextCards = cards.map((c) => (c.uid === uid ? { ...c, flipped: true } : c));
    const nextSelected = [...selectedUids, uid];
    setCards(nextCards);
    setSelectedUids(nextSelected);

    if (nextSelected.length === 2) {
      setMoves((m) => m + 1);
      setLocked(true);
      const [firstUid, secondUid] = nextSelected;
      const first = nextCards.find((c) => c.uid === firstUid)!;
      const second = nextCards.find((c) => c.uid === secondUid)!;

      if (first.pairId === second.pairId) {
        sound.playUnlock();
        window.setTimeout(() => {
          setCards((prev) =>
            prev.map((c) =>
              c.uid === firstUid || c.uid === secondUid ? { ...c, matched: true } : c
            )
          );
          setSelectedUids([]);
          setLocked(false);
        }, 320);
      } else {
        window.setTimeout(() => {
          setCards((prev) =>
            prev.map((c) =>
              c.uid === firstUid || c.uid === secondUid ? { ...c, flipped: false } : c
            )
          );
          setSelectedUids([]);
          setLocked(false);
        }, 650);
      }
    }
  };

  const matchedPairs = cards.filter((c) => c.matched).length / 2;
  const won = matchedPairs === DECK_PAIRS.length;

  return (
    <div className="flex flex-col h-full bg-[#0f3d26] text-white select-none">
      {/* Top Bar */}
      <div className="h-11 px-4 bg-[#0a2919] border-b border-white/10 flex items-center justify-between text-xs shrink-0">
        <div className="flex items-center gap-4">
          <span className="font-semibold">Card Match</span>
          <span className="text-emerald-200/80">
            Pairs: {matchedPairs}/{DECK_PAIRS.length}
          </span>
          <span className="text-emerald-200/80">Moves: {moves}</span>
        </div>

        <button
          type="button"
          onClick={handleRestart}
          className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-white/10 hover:bg-white/15 cursor-default"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          New Deal
        </button>
      </div>

      {/* Table */}
      <div className="flex-1 flex flex-col items-center justify-center p-5">
        <div className="grid grid-cols-4 gap-3">
          {cards.map((card) => {
            const showFace = card.flipped || card.matched;
            return (
              <button
                key={card.uid}
                type="button"
                onClick={() => handleFlip(card.uid)}
                className={`w-20 h-28 rounded-xl border transition-all duration-200 flex flex-col justify-between p-2.5 shadow-lg cursor-default ${
                  showFace
                    ? `bg-white border-slate-300 ${
                        card.matched ? 'ring-2 ring-emerald-400 opacity-85' : ''
                      }`
                    : 'bg-gradient-to-br from-sky-800 to-indigo-950 border-white/25 hover:border-sky-300/60'
                }`}
              >
                {showFace ? (
                  <>
                    <div
                      className={`text-left text-sm font-bold leading-none ${
                        card.isRed ? 'text-rose-600' : 'text-slate-900'
                      }`}
                    >
                      {card.rank}
                      <div className="text-xs">{card.suit}</div>
                    </div>
                    <div
                      className={`text-2xl self-center ${
                        card.isRed ? 'text-rose-600' : 'text-slate-900'
                      }`}
                    >
                      {card.suit}
                    </div>
                    <div
                      className={`text-right text-sm font-bold leading-none rotate-180 ${
                        card.isRed ? 'text-rose-600' : 'text-slate-900'
                      }`}
                    >
                      {card.rank}
                    </div>
                  </>
                ) : (
                  <div className="w-full h-full rounded-lg border border-white/15 bg-white/5 flex items-center justify-center">
                    <div className="w-6 h-6 rounded-full border border-white/20" />
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {won && (
          <div className="mt-5 px-4 py-2 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-xs font-semibold text-emerald-200">
            Cleared in {moves} moves!
          </div>
        )}
      </div>
    </div>
  );
};
