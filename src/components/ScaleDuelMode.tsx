import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Fraction } from '../types';
import { FractionScale } from './FractionScale';
import { soundManager } from '../utils/audio';
import { triggerConfetti, triggerBigWinConfetti, fractionValue } from '../utils/fractionHelpers';
import { Scale, Trophy, Flame, Play, RotateCcw, CheckCircle2, XCircle, ArrowRight } from 'lucide-react';

interface ScaleDuelModeProps {
  highScore: number;
  onUpdateHighScore: (newHighScore: number) => void;
}

export const ScaleDuelMode: React.FC<ScaleDuelModeProps> = ({
  highScore,
  onUpdateHighScore,
}) => {
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [round, setRound] = useState<number>(1);
  const [score, setScore] = useState<number>(0);
  const [streak, setStreak] = useState<number>(0);
  const [leftFraction, setLeftFraction] = useState<Fraction>({ numerator: 1, denominator: 2 });
  const [rightFraction, setRightFraction] = useState<Fraction>({ numerator: 2, denominator: 4 });
  const [userChoice, setUserChoice] = useState<'left' | 'right' | 'equal' | null>(null);
  const [showResult, setShowResult] = useState<boolean>(false);
  const [isCorrect, setIsCorrect] = useState<boolean>(false);

  const generateDuel = useCallback(() => {
    // Generate fractions: either equal (denk) or different
    const isEquivalentPair = Math.random() < 0.35;

    if (isEquivalentPair) {
      // Create equivalent pair (e.g. 1/2 and 2/4, or 2/3 and 4/6, or 3/4 and 6/8)
      const baseNum = Math.floor(Math.random() * 3) + 1;
      const baseDenom = baseNum + Math.floor(Math.random() * 3) + 1;
      const multiplier = Math.floor(Math.random() * 2) + 2; // 2 or 3

      setLeftFraction({ numerator: baseNum, denominator: baseDenom });
      setRightFraction({ numerator: baseNum * multiplier, denominator: baseDenom * multiplier });
    } else {
      const d1 = Math.floor(Math.random() * 7) + 2; // 2..8
      const n1 = Math.floor(Math.random() * (d1 - 1)) + 1;

      const d2 = Math.floor(Math.random() * 7) + 2;
      let n2 = Math.floor(Math.random() * (d2 - 1)) + 1;

      // Ensure they aren't accidentally equal in the unequal branch
      if (n1 * d2 === n2 * d1) {
        n2 = n2 === 1 ? 2 : n2 - 1;
      }

      setLeftFraction({ numerator: n1, denominator: d1 });
      setRightFraction({ numerator: n2, denominator: d2 });
    }

    setUserChoice(null);
    setShowResult(false);
  }, []);

  const startGame = () => {
    setIsPlaying(true);
    setRound(1);
    setScore(0);
    setStreak(0);
    generateDuel();
    soundManager.playClick();
  };

  const handleChoice = (choice: 'left' | 'right' | 'equal') => {
    if (showResult) return;
    setUserChoice(choice);

    const vLeft = fractionValue(leftFraction);
    const vRight = fractionValue(rightFraction);

    let correctChoice: 'left' | 'right' | 'equal' = 'equal';
    if (Math.abs(vLeft - vRight) < 0.0001) correctChoice = 'equal';
    else if (vLeft > vRight) correctChoice = 'left';
    else correctChoice = 'right';

    const right = choice === correctChoice;
    setIsCorrect(right);
    setShowResult(true);

    if (right) {
      soundManager.playSuccess();
      triggerConfetti();
      const newStreak = streak + 1;
      setStreak(newStreak);
      const points = 100 * (1 + (newStreak > 1 ? (newStreak - 1) * 0.5 : 0));
      const nextScore = score + Math.round(points);
      setScore(nextScore);

      if (nextScore > highScore) {
        onUpdateHighScore(nextScore);
      }
    } else {
      soundManager.playError();
      setStreak(0);
    }
  };

  const handleNextRound = () => {
    if (round >= 10) {
      setIsPlaying(false);
      soundManager.playFanfare();
      triggerBigWinConfetti();
    } else {
      setRound((prev) => prev + 1);
      generateDuel();
    }
  };

  if (!isPlaying) {
    return (
      <div className="max-w-xl mx-auto text-center bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
        <div className="w-20 h-20 rounded-3xl bg-indigo-100 text-indigo-700 flex items-center justify-center text-4xl mx-auto shadow-inner">
          ⚖️
        </div>

        <div>
          <h2 className="text-2xl font-black text-slate-800">Kesir Terazisi Düellosu</h2>
          <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">
            10 tur boyunca karşına gelen iki kesri tart! Hangisi daha büyük veya denk mi?
          </p>
        </div>

        <div className="inline-flex items-center gap-2 bg-indigo-50 px-4 py-2 rounded-xl border border-indigo-200 text-indigo-900 font-bold text-sm">
          <Trophy className="w-4 h-4 text-indigo-500" />
          <span>En Yüksek Skorun: {highScore} Puan</span>
        </div>

        <button
          onClick={startGame}
          id="start-scale-duel-btn"
          className="w-full py-4 rounded-2xl bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white font-black text-lg shadow-md transition-all flex items-center justify-center gap-2"
        >
          <Play className="w-5 h-5 fill-current" />
          <span>Düelloya Başla! (10 Tur)</span>
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-5 select-none">
      {/* Top HUD */}
      <div className="flex items-center justify-between bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <span className="text-xs font-bold text-slate-400">TUR</span>
          <div className="text-base font-black text-slate-800">{round} / 10</div>
        </div>

        <div className="flex items-center gap-2 bg-amber-50 px-3 py-1.5 rounded-xl border border-amber-200">
          <Flame className="w-4 h-4 text-amber-500" />
          <span className="text-xs font-bold text-amber-900">Seri: {streak}x</span>
        </div>

        <div className="text-right">
          <span className="text-xs font-bold text-slate-400">SKOR</span>
          <div className="text-base font-black text-indigo-600">{score}</div>
        </div>
      </div>

      {/* Scale Visual Container */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-6">
        <div className="text-center">
          <h3 className="font-extrabold text-slate-800 text-lg">
            Terazide Hangi Taraf Ağır Basar?
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Sol kefe ({leftFraction.numerator}/{leftFraction.denominator}) ile Sağ kefe ({rightFraction.numerator}/{rightFraction.denominator})
          </p>
        </div>

        {/* Dynamic Scale */}
        <FractionScale
          leftFraction={leftFraction}
          rightFraction={rightFraction}
          showComparisonResult={showResult}
        />

        {/* Choice Buttons */}
        {!showResult ? (
          <div className="grid grid-cols-3 gap-3">
            <button
              onClick={() => handleChoice('left')}
              className="p-4 rounded-2xl bg-blue-50 hover:bg-blue-100 border-2 border-blue-200 text-blue-900 font-extrabold text-sm active:scale-95 transition-all shadow-sm flex flex-col items-center"
            >
              <span className="text-xl mb-1">👈</span>
              <span>Sol Büyük</span>
              <span className="text-xs text-blue-600 font-medium mt-0.5">
                ({leftFraction.numerator}/{leftFraction.denominator})
              </span>
            </button>

            <button
              onClick={() => handleChoice('equal')}
              className="p-4 rounded-2xl bg-emerald-50 hover:bg-emerald-100 border-2 border-emerald-200 text-emerald-900 font-extrabold text-sm active:scale-95 transition-all shadow-sm flex flex-col items-center"
            >
              <span className="text-xl mb-1">🤝</span>
              <span>İkisi Eşit (=)</span>
              <span className="text-xs text-emerald-600 font-medium mt-0.5">Denk Kesir</span>
            </button>

            <button
              onClick={() => handleChoice('right')}
              className="p-4 rounded-2xl bg-purple-50 hover:bg-purple-100 border-2 border-purple-200 text-purple-900 font-extrabold text-sm active:scale-95 transition-all shadow-sm flex flex-col items-center"
            >
              <span className="text-xl mb-1">👉</span>
              <span>Sağ Büyük</span>
              <span className="text-xs text-purple-600 font-medium mt-0.5">
                ({rightFraction.numerator}/{rightFraction.denominator})
              </span>
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <div
              className={`p-4 rounded-2xl flex items-center justify-center gap-3 font-extrabold text-base border ${
                isCorrect
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  : 'bg-rose-50 text-rose-800 border-rose-200'
              }`}
            >
              {isCorrect ? (
                <>
                  <CheckCircle2 className="w-6 h-6 text-emerald-600" />
                  <span>Mükemmel Analiz! Doğru Bildin! 🎉</span>
                </>
              ) : (
                <>
                  <XCircle className="w-6 h-6 text-rose-600" />
                  <span>Yanlış! Terazinin durumunu yukarıdan incele.</span>
                </>
              )}
            </div>

            <button
              onClick={handleNextRound}
              className="w-full py-4 rounded-2xl bg-indigo-600 hover:bg-indigo-700 active:scale-98 text-white font-extrabold text-base shadow-md transition-all flex items-center justify-center gap-2"
            >
              <span>{round < 10 ? 'Sıradaki Tur 👉' : 'Düelloyu Tamamla 🏆'}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
