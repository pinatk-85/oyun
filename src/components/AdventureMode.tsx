import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Level, LevelQuestion, Fraction } from '../types';
import { LEVELS } from '../data/levelsData';
import { VisualFraction } from './VisualFraction';
import { NumberLineVisual } from './NumberLineVisual';
import { FractionScale } from './FractionScale';
import { soundManager } from '../utils/audio';
import { triggerConfetti, triggerBigWinConfetti, areEquivalent, formatFractionTurkish } from '../utils/fractionHelpers';
import { Star, Lock, ArrowLeft, ArrowRight, HelpCircle, CheckCircle2, XCircle, RotateCcw, Award } from 'lucide-react';

interface AdventureModeProps {
  progress: Record<number, number>; // levelId -> stars
  onCompleteLevel: (levelId: number, starsEarned: number) => void;
  onBackToMenu?: () => void;
}

export const AdventureMode: React.FC<AdventureModeProps> = ({
  progress,
  onCompleteLevel,
}) => {
  const [selectedLevel, setSelectedLevel] = useState<Level | null>(null);
  const [currentQIndex, setCurrentQIndex] = useState<number>(0);
  const [userSelectedSlices, setUserSelectedSlices] = useState<number[]>([]);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [selectedNumberLineFraction, setSelectedNumberLineFraction] = useState<{ numerator: number; denominator: number } | null>(null);
  const [showHint, setShowHint] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<{ isCorrect: boolean; message: string } | null>(null);
  const [wrongAttemptsInLevel, setWrongAttemptsInLevel] = useState<number>(0);
  const [levelCompletedModal, setLevelCompletedModal] = useState<{ stars: number; levelId: number } | null>(null);
  const [activeCategory, setActiveCategory] = useState<string>('Tümü');

  const totalStars = (Object.values(progress) as number[]).reduce((acc: number, curr: number) => acc + (Number(curr) || 0), 0);

  const startLevel = (level: Level) => {
    setSelectedLevel(level);
    setCurrentQIndex(0);
    setWrongAttemptsInLevel(0);
    setFeedback(null);
    setShowHint(false);
    resetQuestionState(level.questions[0]);
    soundManager.playClick();
  };

  const resetQuestionState = (q: LevelQuestion) => {
    if (q.initialSelectedSlices) {
      setUserSelectedSlices([...q.initialSelectedSlices]);
    } else {
      setUserSelectedSlices([]);
    }
    setSelectedOption(null);
    setSelectedNumberLineFraction(null);
    setFeedback(null);
    setShowHint(false);
  };

  const handleSliceToggle = (sliceIdx: number) => {
    setUserSelectedSlices((prev) =>
      prev.includes(sliceIdx) ? prev.filter((i) => i !== sliceIdx) : [...prev, sliceIdx]
    );
  };

  const handleCheckAnswer = () => {
    if (!selectedLevel) return;
    const q = selectedLevel.questions[currentQIndex];
    let isCorrect = false;

    if (q.type === 'select-slices') {
      const selectedCount = userSelectedSlices.length;
      // Check if selected count matches target numerator or is equivalent
      if (q.secondaryFraction) {
        // e.g. target is 2/4 equivalent to 1/2
        isCorrect = areEquivalent(
          selectedCount,
          q.targetFraction.denominator,
          q.secondaryFraction.numerator,
          q.secondaryFraction.denominator
        );
      } else {
        isCorrect = selectedCount === q.targetFraction.numerator;
      }
    } else if (q.type === 'choose-fraction') {
      isCorrect = selectedOption === q.correctOptionIndex;
    } else if (q.type === 'compare') {
      // Comparison option: index 0: left bigger, index 1: right bigger, index 2: equal
      if (selectedOption !== null && q.secondaryFraction) {
        const leftVal = q.targetFraction.numerator / q.targetFraction.denominator;
        const rightVal = q.secondaryFraction.numerator / q.secondaryFraction.denominator;
        let correctIdx = 0;
        if (Math.abs(leftVal - rightVal) < 0.0001) correctIdx = 2;
        else if (leftVal > rightVal) correctIdx = 0;
        else correctIdx = 1;

        isCorrect = selectedOption === correctIdx;
      }
    } else if (q.type === 'numberline') {
      if (selectedNumberLineFraction) {
        isCorrect = areEquivalent(
          selectedNumberLineFraction.numerator,
          selectedNumberLineFraction.denominator,
          q.targetFraction.numerator,
          q.targetFraction.denominator
        );
      }
    }

    if (isCorrect) {
      soundManager.playSuccess();
      triggerConfetti();
      setFeedback({
        isCorrect: true,
        message: 'Harikasın! Doğru cevap! 🎉',
      });
    } else {
      soundManager.playError();
      setWrongAttemptsInLevel((prev) => prev + 1);
      setFeedback({
        isCorrect: false,
        message: 'Tekrar dene! İpucuna bakabilirsin 💡',
      });
    }
  };

  const handleNextQuestion = () => {
    if (!selectedLevel) return;
    if (currentQIndex < selectedLevel.questions.length - 1) {
      const nextIdx = currentQIndex + 1;
      setCurrentQIndex(nextIdx);
      resetQuestionState(selectedLevel.questions[nextIdx]);
    } else {
      // Level completed! Calculate stars based on mistakes
      let stars = 3;
      if (wrongAttemptsInLevel >= 3) stars = 1;
      else if (wrongAttemptsInLevel >= 1) stars = 2;

      soundManager.playFanfare();
      triggerBigWinConfetti();
      onCompleteLevel(selectedLevel.id, stars);
      setLevelCompletedModal({ stars, levelId: selectedLevel.id });
    }
  };

  const categories = ['Tümü', 'Temel Kesirler', 'Denk Kesirler', 'Tam & Bileşik', 'Karşılaştırma', 'İşlemler'];
  const filteredLevels = activeCategory === 'Tümü' 
    ? LEVELS 
    : LEVELS.filter((l) => l.category === activeCategory);

  // LEVEL LIST VIEW
  if (!selectedLevel) {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header Hero Banner */}
        <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 p-6 rounded-3xl text-white shadow-lg flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold bg-white/20 px-3 py-1 rounded-full uppercase tracking-wider">
              🏆 Kesir Macerası
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold mt-2">Seviye Seçimi & Yol Haritası</h2>
            <p className="text-sm text-blue-100 mt-1 max-w-md">
              Temel kavramlardan usta şampiyon seviyesine kadar 15 eğlenceli aşamayı tamamla, yıldızları topla!
            </p>
          </div>

          <div className="flex items-center gap-3 bg-white/10 backdrop-blur-md px-5 py-3 rounded-2xl border border-white/20 shadow-inner">
            <div className="text-3xl">⭐</div>
            <div>
              <div className="text-xs font-semibold text-blue-200">Toplam Yıldızın</div>
              <div className="text-2xl font-black">{totalStars} / 45</div>
            </div>
          </div>
        </div>

        {/* Category Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => { setActiveCategory(cat); soundManager.playClick(); }}
              className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                activeCategory === cat
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Levels Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredLevels.map((lvl) => {
            const isUnlocked = totalStars >= lvl.starsRequired;
            const earnedStars = progress[lvl.id] || 0;

            return (
              <motion.div
                key={lvl.id}
                whileHover={isUnlocked ? { scale: 1.02, y: -2 } : {}}
                whileTap={isUnlocked ? { scale: 0.98 } : {}}
                onClick={() => isUnlocked && startLevel(lvl)}
                className={`relative p-5 rounded-2xl border transition-all ${
                  isUnlocked
                    ? 'bg-white border-slate-200 shadow-sm hover:shadow-md cursor-pointer group hover:border-blue-300'
                    : 'bg-slate-100/80 border-slate-200 opacity-65 cursor-not-allowed'
                }`}
                id={`level-card-${lvl.id}`}
              >
                {/* Level badge and icon */}
                <div className="flex items-center justify-between mb-3">
                  <span className="w-9 h-9 rounded-xl bg-blue-50 text-blue-700 font-extrabold flex items-center justify-center text-sm border border-blue-100">
                    {lvl.id}
                  </span>
                  <span className="text-2xl">{lvl.icon}</span>
                </div>

                <h3 className="font-bold text-slate-800 text-base group-hover:text-blue-600 transition-colors">
                  {lvl.title}
                </h3>
                <p className="text-xs font-semibold text-blue-600/80 mt-0.5">{lvl.subtitle}</p>
                <p className="text-xs text-slate-500 mt-2 line-clamp-2 leading-relaxed">
                  {lvl.description}
                </p>

                {/* Footer status / Stars */}
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                  {isUnlocked ? (
                    <div className="flex items-center gap-1">
                      {[1, 2, 3].map((starIdx) => (
                        <Star
                          key={starIdx}
                          className={`w-4 h-4 ${
                            starIdx <= earnedStars
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-slate-200'
                          }`}
                        />
                      ))}
                    </div>
                  ) : (
                    <div className="flex items-center gap-1 text-xs font-semibold text-slate-500">
                      <Lock className="w-3.5 h-3.5" />
                      <span>{lvl.starsRequired} Yıldız Gerekli</span>
                    </div>
                  )}

                  <span
                    className={`text-xs font-bold px-2.5 py-1 rounded-lg ${
                      isUnlocked
                        ? 'bg-blue-50 text-blue-700 group-hover:bg-blue-600 group-hover:text-white transition-colors'
                        : 'bg-slate-200 text-slate-500'
                    }`}
                  >
                    {isUnlocked ? (earnedStars > 0 ? 'Tekrar Oyna' : 'Başla') : 'Kilitli'}
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    );
  }

  // ACTIVE LEVEL QUESTION VIEW
  const question = selectedLevel.questions[currentQIndex];

  return (
    <div className="max-w-3xl mx-auto space-y-5 select-none">
      {/* Top Level Bar */}
      <div className="flex items-center justify-between bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
        <button
          onClick={() => { setSelectedLevel(null); soundManager.playClick(); }}
          className="flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-xl transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Seviyeler</span>
        </button>

        <div className="text-center">
          <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">
            Seviye {selectedLevel.id}: {selectedLevel.title}
          </span>
          <div className="text-xs text-slate-400">
            Soru {currentQIndex + 1} / {selectedLevel.questions.length}
          </div>
        </div>

        {/* Question Progress Dots */}
        <div className="flex items-center gap-1.5">
          {selectedLevel.questions.map((_, qIdx) => (
            <div
              key={qIdx}
              className={`w-2.5 h-2.5 rounded-full transition-all ${
                qIdx === currentQIndex
                  ? 'bg-blue-600 scale-125'
                  : qIdx < currentQIndex
                  ? 'bg-emerald-500'
                  : 'bg-slate-200'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Question Card */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-6">
        {/* Instruction & Concept Explainer */}
        <div className="space-y-2">
          <h3 className="text-lg sm:text-xl font-extrabold text-slate-800">
            {question.title}
          </h3>
          <p className="text-sm text-slate-600 leading-relaxed font-medium">
            {question.instruction}
          </p>

          {question.conceptExplainer && (
            <div className="bg-blue-50/80 p-3.5 rounded-2xl border border-blue-100 text-xs text-blue-900 flex items-start gap-2.5">
              <span className="text-lg">💡</span>
              <div>
                <strong className="block font-bold text-blue-950">{question.conceptExplainer.title}</strong>
                <span>{question.conceptExplainer.text}</span>
              </div>
            </div>
          )}
        </div>

        {/* Interactive Question Body depending on type */}
        <div className="py-2 flex flex-col items-center justify-center">
          {/* TYPE: Select Slices */}
          {question.type === 'select-slices' && (
            <div className="space-y-4 flex flex-col items-center">
              <div className="flex items-center gap-4">
                <div className="text-center">
                  <span className="text-xs font-semibold text-slate-500 block mb-1">
                    Hedef Kesir
                  </span>
                  <div className="inline-flex items-center px-4 py-2 rounded-2xl bg-blue-50 border-2 border-blue-200 text-blue-700 font-extrabold text-2xl shadow-sm">
                    {formatFractionTurkish(question.targetFraction)}
                  </div>
                </div>

                {question.secondaryFraction && (
                  <>
                    <span className="text-xl font-bold text-slate-400">=</span>
                    <div className="text-center">
                      <span className="text-xs font-semibold text-slate-500 block mb-1">
                        Denk Olan
                      </span>
                      <div className="inline-flex items-center px-4 py-2 rounded-2xl bg-emerald-50 border-2 border-emerald-200 text-emerald-700 font-extrabold text-2xl shadow-sm">
                        {formatFractionTurkish(question.secondaryFraction)}
                      </div>
                    </div>
                  </>
                )}
              </div>

              <VisualFraction
                numerator={userSelectedSlices.length}
                denominator={question.targetFraction.denominator}
                shapeType={question.shapeType || 'pizza'}
                selectedSlices={userSelectedSlices}
                interactive={feedback?.isCorrect !== true}
                onSliceToggle={handleSliceToggle}
                size={230}
              />
            </div>
          )}

          {/* TYPE: Choose Fraction (Multiple Choice) */}
          {question.type === 'choose-fraction' && (
            <div className="space-y-6 w-full flex flex-col items-center">
              {/* If there's an active shape to read from */}
              {question.shapeType && (
                <VisualFraction
                  numerator={question.targetFraction.numerator}
                  denominator={question.targetFraction.denominator}
                  whole={question.targetFraction.whole}
                  shapeType={question.shapeType}
                  selectedSlices={question.initialSelectedSlices}
                  interactive={false}
                  size={200}
                  showLabels={false}
                />
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full max-w-lg">
                {question.options?.map((opt, idx) => (
                  <motion.button
                    key={idx}
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => {
                      if (feedback?.isCorrect) return;
                      setSelectedOption(idx);
                      soundManager.playClick();
                    }}
                    id={`choice-btn-${idx}`}
                    className={`p-4 rounded-2xl border-2 font-bold text-xl flex flex-col items-center justify-center transition-all ${
                      selectedOption === idx
                        ? 'border-blue-600 bg-blue-50 text-blue-700 shadow-md'
                        : 'border-slate-200 bg-slate-50 hover:bg-white text-slate-700'
                    }`}
                  >
                    {opt.whole && opt.whole > 0 ? (
                      <span className="text-base">{opt.whole} tam {opt.numerator}/{opt.denominator}</span>
                    ) : opt.numerator === 0 && opt.denominator === 1 ? (
                      <span>&lt;</span>
                    ) : opt.numerator === 1 && opt.denominator === 1 ? (
                      <span>=</span>
                    ) : (
                      <div className="flex flex-col items-center leading-tight">
                        <span>{opt.numerator}</span>
                        <span className="w-6 h-0.5 bg-current rounded-full my-0.5" />
                        <span>{opt.denominator}</span>
                      </div>
                    )}
                  </motion.button>
                ))}
              </div>
            </div>
          )}

          {/* TYPE: Compare Scale */}
          {question.type === 'compare' && question.secondaryFraction && (
            <div className="space-y-6 w-full flex flex-col items-center">
              <FractionScale
                leftFraction={question.targetFraction}
                rightFraction={question.secondaryFraction}
                showComparisonResult={false}
              />

              <div className="grid grid-cols-3 gap-3 w-full max-w-md">
                <button
                  onClick={() => { setSelectedOption(0); soundManager.playClick(); }}
                  className={`p-3 rounded-2xl border-2 font-bold text-sm transition-all ${
                    selectedOption === 0
                      ? 'border-blue-600 bg-blue-50 text-blue-700 shadow-md'
                      : 'border-slate-200 bg-slate-50 hover:bg-white text-slate-700'
                  }`}
                >
                  👈 Sol ({question.targetFraction.numerator}/{question.targetFraction.denominator})
                </button>
                <button
                  onClick={() => { setSelectedOption(1); soundManager.playClick(); }}
                  className={`p-3 rounded-2xl border-2 font-bold text-sm transition-all ${
                    selectedOption === 1
                      ? 'border-blue-600 bg-blue-50 text-blue-700 shadow-md'
                      : 'border-slate-200 bg-slate-50 hover:bg-white text-slate-700'
                  }`}
                >
                  👉 Sağ ({question.secondaryFraction.numerator}/{question.secondaryFraction.denominator})
                </button>
                <button
                  onClick={() => { setSelectedOption(2); soundManager.playClick(); }}
                  className={`p-3 rounded-2xl border-2 font-bold text-sm transition-all ${
                    selectedOption === 2
                      ? 'border-blue-600 bg-blue-50 text-blue-700 shadow-md'
                      : 'border-slate-200 bg-slate-50 hover:bg-white text-slate-700'
                  }`}
                >
                  🤝 İkisi Eşit (=)
                </button>
              </div>
            </div>
          )}

          {/* TYPE: Number Line */}
          {question.type === 'numberline' && (
            <div className="w-full">
              <NumberLineVisual
                targetFraction={question.targetFraction}
                divisions={question.targetFraction.denominator}
                onSelectFraction={(f) => setSelectedNumberLineFraction(f)}
              />
            </div>
          )}
        </div>

        {/* Hint Box (Collapsible) */}
        {question.hint && (
          <div className="pt-2">
            {!showHint ? (
              <button
                onClick={() => { setShowHint(true); soundManager.playClick(); }}
                className="text-xs font-semibold text-amber-600 hover:text-amber-700 flex items-center gap-1 bg-amber-50 px-3 py-1.5 rounded-lg border border-amber-200"
              >
                <HelpCircle className="w-3.5 h-3.5" />
                <span>İpucu İster misin?</span>
              </button>
            ) : (
              <div className="bg-amber-50 p-3 rounded-xl border border-amber-200 text-xs text-amber-900 flex items-center gap-2">
                <span>💡</span>
                <span>{question.hint}</span>
              </div>
            )}
          </div>
        )}

        {/* Feedback Message */}
        <AnimatePresence>
          {feedback && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className={`p-4 rounded-2xl flex items-center gap-3 font-bold text-sm border ${
                feedback.isCorrect
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  : 'bg-rose-50 text-rose-800 border-rose-200'
              }`}
            >
              {feedback.isCorrect ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              ) : (
                <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
              )}
              <span>{feedback.message}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Action Controls */}
        <div className="pt-2 flex items-center justify-between border-t border-slate-100">
          <button
            onClick={() => resetQuestionState(question)}
            className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 px-3 py-2 rounded-xl hover:bg-slate-100 transition-all"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Sıfırla</span>
          </button>

          {!feedback?.isCorrect ? (
            <button
              onClick={handleCheckAnswer}
              id="check-answer-btn"
              className="px-6 py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 active:scale-95 text-white font-extrabold text-sm shadow-md transition-all flex items-center gap-2"
            >
              <span>Cevabı Kontrol Et</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={handleNextQuestion}
              id="next-question-btn"
              className="px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white font-extrabold text-sm shadow-md transition-all flex items-center gap-2"
            >
              <span>{currentQIndex < selectedLevel.questions.length - 1 ? 'Sıradaki Soru' : 'Seviyeyi Bitir!'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Level Complete Celebration Modal */}
      <AnimatePresence>
        {levelCompletedModal && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-white max-w-sm w-full p-6 rounded-3xl text-center space-y-5 shadow-2xl border border-slate-100"
            >
              <div className="w-16 h-16 rounded-2xl bg-amber-100 text-amber-600 mx-auto flex items-center justify-center text-3xl shadow-inner">
                <Award className="w-9 h-9" />
              </div>

              <div>
                <h3 className="text-xl font-black text-slate-800">Tebrikler! 🎉</h3>
                <p className="text-xs text-slate-500 mt-1">
                  Seviye {levelCompletedModal.levelId} başarıyla tamamlandı!
                </p>
              </div>

              {/* Stars Display */}
              <div className="flex items-center justify-center gap-2">
                {[1, 2, 3].map((starIdx) => (
                  <motion.div
                    key={starIdx}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: starIdx * 0.15 }}
                  >
                    <Star
                      className={`w-9 h-9 ${
                        starIdx <= levelCompletedModal.stars
                          ? 'fill-amber-400 text-amber-400 drop-shadow-md'
                          : 'text-slate-200'
                      }`}
                    />
                  </motion.div>
                ))}
              </div>

              <div className="flex flex-col gap-2 pt-2">
                {levelCompletedModal.levelId < 15 && (
                  <button
                    onClick={() => {
                      const nextLvl = LEVELS.find((l) => l.id === levelCompletedModal.levelId + 1);
                      if (nextLvl) startLevel(nextLvl);
                      setLevelCompletedModal(null);
                    }}
                    className="w-full py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-sm shadow-md transition-all"
                  >
                    Sonraki Seviyeye Geç 🚀
                  </button>
                )}

                <button
                  onClick={() => {
                    setLevelCompletedModal(null);
                    setSelectedLevel(null);
                  }}
                  className="w-full py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-all"
                >
                  Seviye Haritasına Dön
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
