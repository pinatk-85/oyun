import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChefOrder, ShapeType } from '../types';
import { VisualFraction } from './VisualFraction';
import { soundManager } from '../utils/audio';
import { triggerConfetti, triggerBigWinConfetti } from '../utils/fractionHelpers';
import { Flame, Clock, Trophy, Play, RotateCcw, Heart, Sparkles, Check, X } from 'lucide-react';

interface ChefModeProps {
  highScore: number;
  onUpdateHighScore: (newHighScore: number) => void;
  onIncrementPizzasServed: () => void;
}

const CUSTOMERS = [
  { name: 'Tavşan Pamuk', avatar: '🐰' },
  { name: 'Kedi Minnoş', avatar: '🐱' },
  { name: 'Ayıcık Bobo', avatar: '🐻' },
  { name: 'Tilki Tarçın', avatar: '🦊' },
  { name: 'Köpek Çakıl', avatar: '🐶' },
  { name: 'Maymun Çiko', avatar: '🐵' },
  { name: 'Panda Pufi', avatar: '🐼' },
];

export const ChefMode: React.FC<ChefModeProps> = ({
  highScore,
  onUpdateHighScore,
  onIncrementPizzasServed,
}) => {
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [score, setScore] = useState<number>(0);
  const [streak, setStreak] = useState<number>(0);
  const [lives, setLives] = useState<number>(3);
  const [timeLeft, setTimeLeft] = useState<number>(60);
  const [currentOrder, setCurrentOrder] = useState<ChefOrder | null>(null);
  const [selectedSlices, setSelectedSlices] = useState<number[]>([]);
  const [isGameOver, setIsGameOver] = useState<boolean>(false);
  const [feedbackEffect, setFeedbackEffect] = useState<'success' | 'wrong' | null>(null);

  // Generate a random customer order
  const generateOrder = useCallback((): ChefOrder => {
    const customer = CUSTOMERS[Math.floor(Math.random() * CUSTOMERS.length)];
    const foodTypes: Array<'pizza' | 'chocolate' | 'pie'> = ['pizza', 'chocolate', 'pie'];
    const foodType = foodTypes[Math.floor(Math.random() * foodTypes.length)];

    // Allowed denominators for fun visual layouts
    const denominators = [2, 3, 4, 5, 6, 8, 10];
    const denom = denominators[Math.floor(Math.random() * denominators.length)];
    const num = Math.floor(Math.random() * (denom - 1)) + 1; // 1 to denom-1

    const foodName = foodType === 'pizza' ? 'pizza' : foodType === 'chocolate' ? 'çikolata' : 'pasta';

    return {
      id: Math.random().toString(),
      customerName: customer.name,
      customerAvatar: customer.avatar,
      foodType,
      targetNumerator: num,
      targetDenominator: denom,
      timeLimit: 15,
      dialogue: `Merhaba Şef! Bana bu ${foodName}'nın tam ${num}/${denom}'sini hazırlar mısın?`,
    };
  }, []);

  const startGame = () => {
    setIsPlaying(true);
    setIsGameOver(false);
    setScore(0);
    setStreak(0);
    setLives(3);
    setTimeLeft(60);
    const newOrder = generateOrder();
    setCurrentOrder(newOrder);
    setSelectedSlices([]);
    soundManager.playClick();
  };

  // Main countdown timer
  useEffect(() => {
    if (!isPlaying || isGameOver) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleGameOver();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isPlaying, isGameOver]);

  const handleGameOver = useCallback(() => {
    setIsGameOver(true);
    setIsPlaying(false);
    soundManager.playFanfare();
    if (score > highScore) {
      onUpdateHighScore(score);
      triggerBigWinConfetti();
    }
  }, [score, highScore, onUpdateHighScore]);

  const handleSliceToggle = (sliceIdx: number) => {
    setSelectedSlices((prev) =>
      prev.includes(sliceIdx) ? prev.filter((i) => i !== sliceIdx) : [...prev, sliceIdx]
    );
  };

  const handleServeOrder = () => {
    if (!currentOrder || !isPlaying) return;

    const isCorrect = selectedSlices.length === currentOrder.targetNumerator;

    if (isCorrect) {
      soundManager.playSuccess();
      triggerConfetti();
      onIncrementPizzasServed();

      const newStreak = streak + 1;
      setStreak(newStreak);

      // Points: 100 base + streak bonus + time bonus
      const points = 100 * (1 + (newStreak > 1 ? (newStreak - 1) * 0.5 : 0));
      setScore((prev) => prev + Math.round(points));

      // Extra 3 seconds on correct answer
      setTimeLeft((prev) => Math.min(90, prev + 3));

      setFeedbackEffect('success');
      setTimeout(() => setFeedbackEffect(null), 800);

      // Next order
      const nextOrder = generateOrder();
      setCurrentOrder(nextOrder);
      setSelectedSlices([]);
    } else {
      soundManager.playError();
      setStreak(0);
      setFeedbackEffect('wrong');
      setTimeout(() => setFeedbackEffect(null), 800);

      const nextLives = lives - 1;
      setLives(nextLives);
      if (nextLives <= 0) {
        handleGameOver();
      }
    }
  };

  // MAP shape
  const getShapeType = (food: 'pizza' | 'chocolate' | 'pie'): ShapeType => {
    if (food === 'chocolate') return 'chocolate';
    if (food === 'pie') return 'circle';
    return 'pizza';
  };

  if (!isPlaying && !isGameOver) {
    return (
      <div className="max-w-xl mx-auto text-center bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
        <div className="w-20 h-20 rounded-3xl bg-amber-100 text-amber-700 flex items-center justify-center text-4xl mx-auto shadow-inner">
          🍕
        </div>

        <div>
          <h2 className="text-2xl font-black text-slate-800">Pizza & Tatlı Şefi</h2>
          <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">
            Müşteriler sipariş veriyor! İstenen kesir kadar dilim seçip siparişi hızlıca teslim et.
          </p>
        </div>

        {/* High Score Preview */}
        <div className="inline-flex items-center gap-2 bg-amber-50 px-4 py-2 rounded-xl border border-amber-200 text-amber-900 font-bold text-sm">
          <Trophy className="w-4 h-4 text-amber-500" />
          <span>En Yüksek Skorun: {highScore} Puan</span>
        </div>

        <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 text-left text-xs space-y-2 text-slate-600">
          <div className="font-bold text-slate-700">Nasıl Oynanır?</div>
          <div className="flex items-center gap-2">
            <span>⏱️</span> 60 saniyen var. Her doğru sipariş +3 saniye kazandırır!
          </div>
          <div className="flex items-center gap-2">
            <span>🔥</span> Kombo yaptıkça skor çarpanın katlanır (1.5x, 2x, 2.5x)!
          </div>
          <div className="flex items-center gap-2">
            <span>❤️</span> Toplam 3 canın var, dikkatli dilimle!
          </div>
        </div>

        <button
          onClick={startGame}
          id="start-chef-game-btn"
          className="w-full py-4 rounded-2xl bg-amber-500 hover:bg-amber-600 active:scale-95 text-white font-black text-lg shadow-md transition-all flex items-center justify-center gap-2"
        >
          <Play className="w-5 h-5 fill-current" />
          <span>Şefliğe Başla! 🚀</span>
        </button>
      </div>
    );
  }

  // GAME OVER SCREEN
  if (isGameOver) {
    return (
      <div className="max-w-md mx-auto text-center bg-white p-8 rounded-3xl border border-slate-200 shadow-xl space-y-6">
        <div className="text-5xl">👨‍🍳🎉</div>

        <div>
          <h3 className="text-2xl font-black text-slate-800">Mutfak Vardiyası Bitti!</h3>
          <p className="text-xs text-slate-500 mt-1">Harika bir iş çıkardın şef!</p>
        </div>

        <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-3">
          <div className="text-xs text-slate-500 font-semibold">KAZANDIĞIN SKOR</div>
          <div className="text-4xl font-black text-amber-600">{score}</div>

          {score > highScore && (
            <div className="text-xs font-bold text-emerald-600 bg-emerald-50 py-1 px-3 rounded-full inline-block border border-emerald-200">
              🏆 YENİ REKOR!
            </div>
          )}
        </div>

        <button
          onClick={startGame}
          className="w-full py-3.5 rounded-2xl bg-blue-600 hover:bg-blue-700 active:scale-95 text-white font-extrabold text-sm shadow-md transition-all flex items-center justify-center gap-2"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Tekrar Oyna</span>
        </button>
      </div>
    );
  }

  // ACTIVE GAME VIEW
  return (
    <div className="max-w-2xl mx-auto space-y-4 select-none">
      {/* HUD Header */}
      <div className="grid grid-cols-4 gap-2 bg-white p-3 rounded-2xl border border-slate-200 shadow-sm text-center">
        {/* Score */}
        <div className="flex flex-col items-center">
          <span className="text-[11px] font-bold text-slate-400">SKOR</span>
          <span className="text-lg font-black text-slate-800">{score}</span>
        </div>

        {/* Timer */}
        <div className="flex flex-col items-center">
          <span className="text-[11px] font-bold text-slate-400 flex items-center gap-0.5">
            <Clock className="w-3 h-3 text-blue-500" /> SÜRE
          </span>
          <span
            className={`text-lg font-black ${
              timeLeft <= 10 ? 'text-rose-600 animate-pulse' : 'text-blue-600'
            }`}
          >
            {timeLeft}s
          </span>
        </div>

        {/* Combo */}
        <div className="flex flex-col items-center">
          <span className="text-[11px] font-bold text-slate-400 flex items-center gap-0.5">
            <Flame className="w-3 h-3 text-amber-500" /> KOMBO
          </span>
          <span className="text-lg font-black text-amber-600">
            {streak > 0 ? `${streak}x` : '-'}
          </span>
        </div>

        {/* Lives */}
        <div className="flex flex-col items-center">
          <span className="text-[11px] font-bold text-slate-400">CANLAR</span>
          <div className="flex items-center gap-1 mt-1">
            {Array.from({ length: 3 }).map((_, idx) => (
              <Heart
                key={idx}
                className={`w-4 h-4 ${
                  idx < lives ? 'fill-rose-500 text-rose-500' : 'text-slate-200'
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Customer & Order Bubble */}
      {currentOrder && (
        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center gap-4 border-b border-slate-100 pb-3">
            <div className="text-4xl p-2 rounded-2xl bg-amber-50 border border-amber-200 shadow-sm">
              {currentOrder.customerAvatar}
            </div>
            <div>
              <div className="text-xs font-bold text-slate-400">MÜŞTERİ</div>
              <div className="font-bold text-slate-800 text-base">{currentOrder.customerName}</div>
              <div className="text-xs text-slate-600 mt-0.5">{currentOrder.dialogue}</div>
            </div>
          </div>

          {/* Requested Fraction Banner */}
          <div className="flex items-center justify-between bg-amber-50/80 p-3.5 rounded-2xl border border-amber-200">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-600" />
              <span className="text-xs font-bold text-amber-950">İstenen Kesir:</span>
            </div>
            <div className="text-xl font-extrabold text-amber-700 bg-white px-4 py-1 rounded-xl border border-amber-300 shadow-sm">
              {currentOrder.targetNumerator} / {currentOrder.targetDenominator}
            </div>
          </div>

          {/* Interactive Food Visualizer */}
          <div className="relative py-2 flex flex-col items-center justify-center">
            <VisualFraction
              numerator={selectedSlices.length}
              denominator={currentOrder.targetDenominator}
              shapeType={getShapeType(currentOrder.foodType)}
              selectedSlices={selectedSlices}
              interactive={true}
              onSliceToggle={handleSliceToggle}
              size={210}
            />

            {/* Flash Feedback */}
            <AnimatePresence>
              {feedbackEffect && (
                <motion.div
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1.1, opacity: 1 }}
                  exit={{ scale: 0.8, opacity: 0 }}
                  className={`absolute inset-0 flex items-center justify-center rounded-3xl backdrop-blur-xs ${
                    feedbackEffect === 'success'
                      ? 'bg-emerald-500/20 text-emerald-600'
                      : 'bg-rose-500/20 text-rose-600'
                  }`}
                >
                  <div className="bg-white px-6 py-3 rounded-2xl shadow-xl font-black text-xl flex items-center gap-2 border">
                    {feedbackEffect === 'success' ? (
                      <>
                        <Check className="w-6 h-6 text-emerald-600" />
                        <span>MÜKEMMEL! 🎉</span>
                      </>
                    ) : (
                      <>
                        <X className="w-6 h-6 text-rose-600" />
                        <span>YANLIŞ DİLİM! ❌</span>
                      </>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Serve Button */}
          <button
            onClick={handleServeOrder}
            id="serve-order-btn"
            className="w-full py-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 active:scale-98 text-white font-extrabold text-base shadow-md transition-all flex items-center justify-center gap-2"
          >
            <span>🍽️ Siparişi Servis Et!</span>
          </button>
        </div>
      )}
    </div>
  );
};
