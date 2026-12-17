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

const SuitIcon: React.FC<{ suit: CardItem['suit']; className?: string }> = ({
  suit,
  className = 'w-4 h-4',
}) => {
  switch (suit) {
    case '♠':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="currentColor">
          <path d="M12 2C9 6.5 4 9.8 4 14a4.5 4.5 0 0 0 7.2 3.6c-.2 1.7-.9 3.1-2.2 4.4h6c-1.3-1.3-2-2.7-2.2-4.4A4.5 4.5 0 0 0 20 14c0-4.2-5-7.5-8-12Z" />
        </svg>
      );
    case '♥':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="currentColor">
          <path d="M12 21.35 10.55 20.03C5.4 15.36 2 12.27 2 8.5A5.5 5.5 0 0 1 7.5 3c1.74 0 3.41.81 4.5 2.08A6 6 0 0 1 16.5 3 5.5 5.5 0 0 1 22 8.5c0 3.77-3.4 6.86-8.55 11.54L12 21.35Z" />
        </svg>
      );
    case '♦':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="currentColor">
          <path d="M12 2 4.5 12 12 22l7.5-10L12 2Z" />
        </svg>
      );
    case '♣':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="currentColor">
          <path d="M12 3a4 4 0 0 0-3.2 6.4 4.2 4.2 0 1 0-1.6 7.9 4 4 0 0 0 3.9-1.5c-.2 1.8-.9 3.2-2.1 4.2h6c-1.2-1-1.9-2.4-2.1-4.2a4 4 0 0 0 3.9 1.5 4.2 4.2 0 1 0-1.6-7.9A4 4 0 0 0 12 3Z" />
        </svg>
      );
  }
};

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
    <div
      className="flex flex-col h-full text-white select-none"
      style={{
        background: 'radial-gradient(circle at 50% 45%, #134e32 0%, #072315 100%)',
      }}
    >
      {/* Top Bar */}
      <div className="h-11 px-4 bg-black/35 border-b border-white/10 flex items-center justify-between text-xs shrink-0">
        <div className="flex items-center gap-4">
          <span className="font-semibold tracking-wide text-emerald-100">Card Match</span>
          <span className="text-emerald-200/75">
            Pairs: <strong className="text-white">{matchedPairs}</strong>/{DECK_PAIRS.length}
          </span>
          <span className="text-emerald-200/75">
            Moves: <strong className="text-white">{moves}</strong>
          </span>
        </div>

        <button
          type="button"
          onClick={handleRestart}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white/10 hover:bg-white/15 text-slate-100 transition-colors cursor-default"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          New Deal
        </button>
      </div>

      {/* Table */}
      <div className="flex-1 flex flex-col items-center justify-center p-5">
        <div className="grid grid-cols-4 gap-3.5">
          {cards.map((card) => {
            const showFace = card.flipped || card.matched;
            const inkClass = card.isRed ? 'text-[#c81e3a]' : 'text-[#111827]';

            return (
              <button
                key={card.uid}
                type="button"
                onClick={() => handleFlip(card.uid)}
                className={`relative w-[86px] h-[122px] rounded-xl transition-all duration-200 cursor-default ${
                  showFace
                    ? `bg-gradient-to-b from-white to-[#f1f5f9] shadow-[0_10px_24px_rgba(0,0,0,0.45)] border ${
                        card.matched
                          ? 'border-amber-300/80 ring-2 ring-amber-300/35 opacity-90'
                          : 'border-slate-300'
                      }`
                    : 'bg-white p-[4px] shadow-[0_10px_24px_rgba(0,0,0,0.45)] hover:-translate-y-0.5 border border-slate-200'
                }`}
              >
                {showFace ? (
                  <div className="w-full h-full p-1.5 flex flex-col justify-between relative">
                    {/* Inner luxury frame */}
                    <div
                      className={`w-full h-full rounded-lg border ${
                        card.isRed ? 'border-rose-200/70' : 'border-slate-200'
                      } flex flex-col justify-between p-1.5`}
                    >
                      {/* Top-left pip */}
                      <div className={`flex flex-col items-center self-start leading-none ${inkClass}`}>
                        <span className="text-sm font-bold tracking-tight">{card.rank}</span>
                        <SuitIcon suit={card.suit} className="w-3 h-3 mt-0.5" />
                      </div>

                      {/* Center emblem */}
                      <div className={`self-center flex flex-col items-center ${inkClass}`}>
                        {['K', 'Q', 'J'].includes(card.rank) ? (
                          <div className="flex flex-col items-center">
                            <span className="text-xl font-serif font-bold leading-none">
                              {card.rank}
                            </span>
                            <SuitIcon suit={card.suit} className="w-5 h-5 mt-0.5 opacity-90" />
                          </div>
                        ) : (
                          <SuitIcon suit={card.suit} className="w-8 h-8 drop-shadow-sm" />
                        )}
                      </div>

                      {/* Bottom-right pip (inverted) */}
                      <div
                        className={`flex flex-col items-center self-end leading-none rotate-180 ${inkClass}`}
                      >
                        <span className="text-sm font-bold tracking-tight">{card.rank}</span>
                        <SuitIcon suit={card.suit} className="w-3 h-3 mt-0.5" />
                      </div>
                    </div>
                  </div>
                ) : (
                  /* Royal Blue Filigree Card Back */
                  <div
                    className="w-full h-full rounded-lg bg-gradient-to-br from-[#1e3a8a] via-[#172554] to-[#0f172a] border border-amber-300/40 flex items-center justify-center overflow-hidden relative"
                  >
                    <div
                      className="absolute inset-1 rounded border border-amber-200/25 opacity-80"
                      style={{
                        backgroundImage:
                          'repeating-linear-gradient(45deg, rgba(251,191,36,0.12) 0px, rgba(251,191,36,0.12) 1px, transparent 1px, transparent 7px), repeating-linear-gradient(-45deg, rgba(251,191,36,0.12) 0px, rgba(251,191,36,0.12) 1px, transparent 1px, transparent 7px)',
                      }}
                    />
                    <div className="w-7 h-7 rounded-full border border-amber-300/50 bg-[#0f172a]/70 flex items-center justify-center">
                      <div className="w-3 h-3 rotate-45 bg-amber-300/70" />
                    </div>
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {won && (
          <div className="mt-5 px-5 py-2 rounded-full bg-amber-400/15 border border-amber-300/40 text-xs font-semibold text-amber-200 shadow-lg">
            Cleared in {moves} moves!
          </div>
        )}
      </div>
    </div>
  );
};
