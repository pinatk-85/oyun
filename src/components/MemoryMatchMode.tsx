import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { VisualFraction } from './VisualFraction';
import { soundManager } from '../utils/audio';
import { triggerConfetti, triggerBigWinConfetti, areEquivalent } from '../utils/fractionHelpers';
import { RotateCcw, Trophy, Clock, Play } from 'lucide-react';

interface MemoryCard {
  id: string;
  pairId: number;
  type: 'visual' | 'number';
  numerator: number;
  denominator: number;
  isFlipped: boolean;
  isMatched: boolean;
}

interface MemoryMatchModeProps {
  highScore: number;
  onUpdateHighScore: (newHighScore: number) => void;
}

export const MemoryMatchMode: React.FC<MemoryMatchModeProps> = ({
  highScore,
  onUpdateHighScore,
}) => {
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [cards, setCards] = useState<MemoryCard[]>([]);
  const [flippedCardIds, setFlippedCardIds] = useState<string[]>([]);
  const [moves, setMoves] = useState<number>(0);
  const [matches, setMatches] = useState<number>(0);
  const [timeElapsed, setTimeElapsed] = useState<number>(0);
  const [isCompleted, setIsCompleted] = useState<boolean>(false);

  const initGame = () => {
    const fractionPairs = [
      { n: 1, d: 2 },
      { n: 1, d: 4 },
      { n: 3, d: 4 },
      { n: 2, d: 3 },
      { n: 2, d: 5 },
      { n: 5, d: 6 },
    ];

    const generatedCards: MemoryCard[] = [];
    fractionPairs.forEach((fp, index) => {
      // Visual Card
      generatedCards.push({
        id: `vis-${index}`,
        pairId: index,
        type: 'visual',
        numerator: fp.n,
        denominator: fp.d,
        isFlipped: false,
        isMatched: false,
      });
      // Number Card
      generatedCards.push({
        id: `num-${index}`,
        pairId: index,
        type: 'number',
        numerator: fp.n,
        denominator: fp.d,
        isFlipped: false,
        isMatched: false,
      });
    });

    // Shuffle cards
    const shuffled = [...generatedCards].sort(() => Math.random() - 0.5);
    setCards(shuffled);
    setFlippedCardIds([]);
    setMoves(0);
    setMatches(0);
    setTimeElapsed(0);
    setIsCompleted(false);
    setIsPlaying(true);
    soundManager.playClick();
  };

  // Timer
  useEffect(() => {
    if (!isPlaying || isCompleted) return;
    const interval = setInterval(() => {
      setTimeElapsed((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [isPlaying, isCompleted]);

  const handleCardClick = (card: MemoryCard) => {
    if (card.isFlipped || card.isMatched || flippedCardIds.length >= 2) return;

    soundManager.playSlice();

    // Flip this card
    const updatedCards = cards.map((c) =>
      c.id === card.id ? { ...c, isFlipped: true } : c
    );
    setCards(updatedCards);

    const newFlipped = [...flippedCardIds, card.id];
    setFlippedCardIds(newFlipped);

    if (newFlipped.length === 2) {
      setMoves((m) => m + 1);
      const firstCard = updatedCards.find((c) => c.id === newFlipped[0])!;
      const secondCard = updatedCards.find((c) => c.id === newFlipped[1])!;

      // Check if pair matches (same pairId or equivalent fractions)
      if (firstCard.pairId === secondCard.pairId || areEquivalent(firstCard.numerator, firstCard.denominator, secondCard.numerator, secondCard.denominator)) {
        // MATCH!
        setTimeout(() => {
          soundManager.playSuccess();
          triggerConfetti();
          setCards((prev) =>
            prev.map((c) =>
              c.id === firstCard.id || c.id === secondCard.id
                ? { ...c, isMatched: true, isFlipped: true }
                : c
            )
          );
          setFlippedCardIds([]);
          const nextMatches = matches + 1;
          setMatches(nextMatches);

          // All 6 pairs matched!
          if (nextMatches >= 6) {
            setIsCompleted(true);
            soundManager.playFanfare();
            triggerBigWinConfetti();
            const calculatedScore = Math.max(100, 1000 - moves * 25 - timeElapsed * 5);
            if (calculatedScore > highScore) {
              onUpdateHighScore(calculatedScore);
            }
          }
        }, 500);
      } else {
        // NO MATCH - flip back
        setTimeout(() => {
          soundManager.playError();
          setCards((prev) =>
            prev.map((c) =>
              c.id === firstCard.id || c.id === secondCard.id
                ? { ...c, isFlipped: false }
                : c
            )
          );
          setFlippedCardIds([]);
        }, 1000);
      }
    }
  };

  if (!isPlaying) {
    return (
      <div className="max-w-xl mx-auto text-center bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
        <div className="w-20 h-20 rounded-3xl bg-pink-100 text-pink-700 flex items-center justify-center text-4xl mx-auto shadow-inner">
          🃏
        </div>

        <div>
          <h2 className="text-2xl font-black text-slate-800">Kesir Hafıza Kartları</h2>
          <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">
            Görsel pizza/çikolata şekilleri ile sayısal kesir kartlarını eşleştir!
          </p>
        </div>

        <button
          onClick={initGame}
          className="w-full py-4 rounded-2xl bg-pink-600 hover:bg-pink-700 active:scale-95 text-white font-black text-lg shadow-md transition-all flex items-center justify-center gap-2"
        >
          <Play className="w-5 h-5 fill-current" />
          <span>Hafıza Oyununa Başla!</span>
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-5 select-none">
      {/* HUD */}
      <div className="flex items-center justify-between bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-4">
          <div>
            <span className="text-[11px] font-bold text-slate-400">HAMLE</span>
            <div className="text-base font-black text-slate-800">{moves}</div>
          </div>
          <div>
            <span className="text-[11px] font-bold text-slate-400">EŞLEŞME</span>
            <div className="text-base font-black text-emerald-600">{matches} / 6</div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 text-blue-600 font-bold text-sm bg-blue-50 px-3 py-1.5 rounded-xl border border-blue-200">
          <Clock className="w-4 h-4" />
          <span>{timeElapsed}s</span>
        </div>

        <button
          onClick={initGame}
          className="flex items-center gap-1 text-xs font-bold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-xl transition-all"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Yeniden Başla</span>
        </button>
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
        {cards.map((card) => {
          const isOpen = card.isFlipped || card.isMatched;

          return (
            <motion.div
              key={card.id}
              whileHover={!isOpen ? { scale: 1.04 } : {}}
              whileTap={!isOpen ? { scale: 0.96 } : {}}
              onClick={() => handleCardClick(card)}
              className={`h-36 sm:h-40 rounded-2xl border-2 flex flex-col items-center justify-center p-2 cursor-pointer transition-all duration-300 ${
                card.isMatched
                  ? 'bg-emerald-50 border-emerald-300 opacity-70 cursor-default'
                  : isOpen
                  ? 'bg-white border-blue-500 shadow-md'
                  : 'bg-gradient-to-br from-indigo-500 to-purple-600 border-indigo-400 text-white shadow-sm hover:shadow-md'
              }`}
            >
              {isOpen ? (
                card.type === 'visual' ? (
                  <VisualFraction
                    numerator={card.numerator}
                    denominator={card.denominator}
                    shapeType="pizza"
                    size={80}
                    showLabels={false}
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center font-extrabold text-2xl text-blue-700">
                    <span>{card.numerator}</span>
                    <span className="w-8 h-1 bg-blue-700 rounded-full my-0.5" />
                    <span>{card.denominator}</span>
                  </div>
                )
              ) : (
                <div className="text-3xl font-black opacity-80 select-none">?</div>
              )}
            </motion.div>
          );
        })}
      </div>

      {/* Completion Modal */}
      {isCompleted && (
        <div className="bg-emerald-50 p-6 rounded-3xl border border-emerald-200 text-center space-y-4 shadow-sm">
          <div className="text-4xl">🏆🎉</div>
          <h3 className="text-xl font-black text-emerald-950">Harika Hafıza!</h3>
          <p className="text-xs text-emerald-800">
            {timeElapsed} saniyede ve {moves} hamlede tüm kesirleri eşleştirdin!
          </p>
          <button
            onClick={initGame}
            className="px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm shadow-md transition-all inline-flex items-center gap-2"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Tekrar Oyna</span>
          </button>
        </div>
      )}
    </div>
  );
};
