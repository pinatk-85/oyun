import React, { useState, useEffect } from 'react';
import { GameMode, UserProgress } from './types';
import { Navbar } from './components/Navbar';
import { AdventureMode } from './components/AdventureMode';
import { ChefMode } from './components/ChefMode';
import { ScaleDuelMode } from './components/ScaleDuelMode';
import { MemoryMatchMode } from './components/MemoryMatchMode';
import { FractionLab } from './components/FractionLab';
import { AchievementModal } from './components/AchievementModal';
import { soundManager } from './utils/audio';
import { triggerBigWinConfetti, ACHIEVEMENTS_LIST } from './utils/fractionHelpers';
import { motion, AnimatePresence } from 'motion/react';
import { Award, Sparkles } from 'lucide-react';

const STORAGE_KEY = 'kesir_ustasi_progress_v1';

const defaultProgress: UserProgress = {
  levelStars: { 1: 0 },
  highScores: {
    chef: 0,
    scale: 0,
    memory: 0,
  },
  totalCorrect: 0,
  totalPizzasServed: 0,
  achievements: [],
  soundEnabled: true,
};

export default function App() {
  const [progress, setProgress] = useState<UserProgress>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return { ...defaultProgress, ...JSON.parse(saved) };
      }
    } catch {
      // Fallback
    }
    return defaultProgress;
  });

  const [currentMode, setCurrentMode] = useState<GameMode>('adventure');
  const [isAchievementModalOpen, setIsAchievementModalOpen] = useState<boolean>(false);
  const [newAchievementToast, setNewAchievementToast] = useState<{ id: string; title: string; icon: string } | null>(null);

  // Sync with localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore
    }
  }, [progress]);

  // Sync sound settings
  useEffect(() => {
    soundManager.setMuted(!progress.soundEnabled);
  }, [progress.soundEnabled]);

  const toggleSound = () => {
    setProgress((prev) => {
      const next = !prev.soundEnabled;
      soundManager.setMuted(!next);
      return { ...prev, soundEnabled: next };
    });
  };

  const unlockAchievement = (id: string) => {
    if (progress.achievements.includes(id)) return;

    const ach = ACHIEVEMENTS_LIST.find((a) => a.id === id);
    if (!ach) return;

    setProgress((prev) => ({
      ...prev,
      achievements: [...prev.achievements, id],
    }));

    soundManager.playFanfare();
    triggerBigWinConfetti();
    setNewAchievementToast({ id: ach.id, title: ach.title, icon: ach.icon });

    setTimeout(() => {
      setNewAchievementToast(null);
    }, 4000);
  };

  const handleLevelComplete = (levelId: number, starsEarned: number) => {
    setProgress((prev) => {
      const prevStars = prev.levelStars[levelId] || 0;
      const updatedStars = Math.max(prevStars, starsEarned);
      const newLevelStars = { ...prev.levelStars, [levelId]: updatedStars };

      return {
        ...prev,
        levelStars: newLevelStars,
        totalCorrect: prev.totalCorrect + 1,
      };
    });

    // Check level achievements
    unlockAchievement('first_step');

    // If all levels 15 completed with 3 stars
    const total3Stars = Object.values(progress.levelStars).filter((s) => s === 3).length;
    if (total3Stars >= 14 && starsEarned === 3) {
      unlockAchievement('fraction_champion');
    }
  };

  const handleUpdateChefHighScore = (score: number) => {
    setProgress((prev) => ({
      ...prev,
      highScores: {
        ...prev.highScores,
        chef: Math.max(prev.highScores.chef, score),
      },
    }));

    if (score >= 1000) {
      unlockAchievement('master_chef');
    }
  };

  const handleIncrementPizzas = () => {
    setProgress((prev) => {
      const count = prev.totalPizzasServed + 1;
      if (count >= 5) {
        unlockAchievement('pizza_chef');
      }
      return { ...prev, totalPizzasServed: count };
    });
  };

  const handleUpdateScaleHighScore = (score: number) => {
    setProgress((prev) => ({
      ...prev,
      highScores: {
        ...prev.highScores,
        scale: Math.max(prev.highScores.scale, score),
      },
    }));

    if (score >= 500) {
      unlockAchievement('scale_master');
    }
  };

  const handleUpdateMemoryHighScore = (score: number) => {
    setProgress((prev) => ({
      ...prev,
      highScores: {
        ...prev.highScores,
        memory: Math.max(prev.highScores.memory, score),
      },
    }));
  };

  const totalStars = (Object.values(progress.levelStars) as number[]).reduce((acc: number, curr: number) => acc + (Number(curr) || 0), 0);

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 font-sans flex flex-col selection:bg-amber-200">
      {/* Navigation Header */}
      <Navbar
        currentMode={currentMode}
        onSelectMode={setCurrentMode}
        totalStars={totalStars}
        soundEnabled={progress.soundEnabled}
        onToggleSound={toggleSound}
        onOpenAchievements={() => setIsAchievementModalOpen(true)}
        achievementCount={progress.achievements.length}
      />

      {/* Main Game Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6">
        <AnimatePresence mode="wait">
          {currentMode === 'adventure' && (
            <motion.div
              key="adventure"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <AdventureMode
                progress={progress.levelStars}
                onCompleteLevel={handleLevelComplete}
              />
            </motion.div>
          )}

          {currentMode === 'chef' && (
            <motion.div
              key="chef"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <ChefMode
                highScore={progress.highScores.chef}
                onUpdateHighScore={handleUpdateChefHighScore}
                onIncrementPizzasServed={handleIncrementPizzas}
              />
            </motion.div>
          )}

          {currentMode === 'scale' && (
            <motion.div
              key="scale"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <ScaleDuelMode
                highScore={progress.highScores.scale}
                onUpdateHighScore={handleUpdateScaleHighScore}
              />
            </motion.div>
          )}

          {currentMode === 'memory' && (
            <motion.div
              key="memory"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <MemoryMatchMode
                highScore={progress.highScores.memory}
                onUpdateHighScore={handleUpdateMemoryHighScore}
              />
            </motion.div>
          )}

          {currentMode === 'lab' && (
            <motion.div
              key="lab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <FractionLab />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Achievement Unlocked Toast Notification */}
      <AnimatePresence>
        {newAchievementToast && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.9 }}
            className="fixed bottom-6 right-6 z-50 bg-gradient-to-r from-amber-500 to-orange-500 text-white p-4 rounded-2xl shadow-2xl flex items-center gap-3 border border-amber-300"
          >
            <div className="text-3xl">{newAchievementToast.icon}</div>
            <div>
              <div className="flex items-center gap-1 text-[11px] font-extrabold uppercase tracking-wider text-amber-100">
                <Sparkles className="w-3 h-3" />
                <span>Yeni Rozet Kazanıldı!</span>
              </div>
              <div className="text-base font-black">{newAchievementToast.title}</div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Achievements Modal */}
      <AchievementModal
        isOpen={isAchievementModalOpen}
        onClose={() => setIsAchievementModalOpen(false)}
        unlockedAchievements={progress.achievements}
      />

      {/* Footer */}
      <footer className="mt-auto border-t border-slate-200 bg-white py-4 px-6 text-center text-xs text-slate-500">
        <p>🍕 Kesir Ustası — Evde ve Okulda Eğlenceli Matematik Kesirler Oyunu</p>
      </footer>
    </div>
  );
}
