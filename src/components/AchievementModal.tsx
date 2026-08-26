import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ACHIEVEMENTS_LIST } from '../utils/fractionHelpers';
import { X, Award, CheckCircle2, Lock } from 'lucide-react';

interface AchievementModalProps {
  isOpen: boolean;
  onClose: () => void;
  unlockedAchievements: string[];
}

export const AchievementModal: React.FC<AchievementModalProps> = ({
  isOpen,
  onClose,
  unlockedAchievements,
}) => {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="bg-white max-w-lg w-full p-6 rounded-3xl space-y-6 shadow-2xl border border-slate-100 max-h-[85vh] overflow-y-auto"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center text-xl shadow-inner">
                <Award className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-extrabold text-slate-800 text-lg">Başarılar & Rozetler</h3>
                <p className="text-xs text-slate-500">
                  {unlockedAchievements.length} / {ACHIEVEMENTS_LIST.length} Rozet Kazanıldı
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Achievement List */}
          <div className="grid grid-cols-1 gap-3">
            {ACHIEVEMENTS_LIST.map((ach) => {
              const isUnlocked = unlockedAchievements.includes(ach.id);

              return (
                <div
                  key={ach.id}
                  className={`p-4 rounded-2xl border flex items-center gap-4 transition-all ${
                    isUnlocked
                      ? 'bg-amber-50/60 border-amber-200 text-amber-950 shadow-xs'
                      : 'bg-slate-50 border-slate-200 opacity-60 text-slate-500'
                  }`}
                >
                  <div
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shrink-0 ${
                      isUnlocked ? 'bg-amber-100 border border-amber-300' : 'bg-slate-200'
                    }`}
                  >
                    {ach.icon}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-sm truncate">{ach.title}</h4>
                      {isUnlocked ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      ) : (
                        <Lock className="w-3.5 h-3.5 text-slate-400" />
                      )}
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">{ach.description}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <button
            onClick={onClose}
            className="w-full py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md transition-all"
          >
            Kapat
          </button>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
