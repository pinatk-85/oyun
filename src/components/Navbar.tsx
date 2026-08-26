import React from 'react';
import { GameMode } from '../types';
import { soundManager } from '../utils/audio';
import { Volume2, VolumeX, Award, Star, Compass, Utensils, Scale, LayoutGrid, FlaskConical } from 'lucide-react';

interface NavbarProps {
  currentMode: GameMode;
  onSelectMode: (mode: GameMode) => void;
  totalStars: number;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onOpenAchievements: () => void;
  achievementCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentMode,
  onSelectMode,
  totalStars,
  soundEnabled,
  onToggleSound,
  onOpenAchievements,
  achievementCount,
}) => {
  const navItems: Array<{ id: GameMode; label: string; icon: React.ReactNode }> = [
    { id: 'adventure', label: 'Macera (15 Seviye)', icon: <Compass className="w-4 h-4" /> },
    { id: 'chef', label: 'Pizza Şefi', icon: <Utensils className="w-4 h-4" /> },
    { id: 'scale', label: 'Terazi Düellosu', icon: <Scale className="w-4 h-4" /> },
    { id: 'memory', label: 'Hafıza Kartları', icon: <LayoutGrid className="w-4 h-4" /> },
    { id: 'lab', label: 'Kesir Laboratuvarı', icon: <FlaskConical className="w-4 h-4" /> },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-col md:flex-row items-center justify-between gap-3">
        {/* Brand / Logo */}
        <div className="flex items-center justify-between w-full md:w-auto">
          <div
            onClick={() => { onSelectMode('adventure'); soundManager.playClick(); }}
            className="flex items-center gap-3 cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-amber-500 to-rose-500 flex items-center justify-center text-2xl shadow-md group-hover:scale-105 transition-transform">
              🍕
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h1 className="text-lg font-black text-slate-900 tracking-tight leading-none">
                  Kesir Ustası
                </h1>
                <span className="text-[10px] font-extrabold uppercase bg-amber-100 text-amber-900 px-1.5 py-0.5 rounded-md border border-amber-200">
                  Oyun & Eğlence
                </span>
              </div>
              <p className="text-[11px] text-slate-500 font-medium">
                Matematik Kesirler Dünyası
              </p>
            </div>
          </div>

          {/* Mobile Right Controls */}
          <div className="flex items-center gap-2 md:hidden">
            <button
              onClick={onOpenAchievements}
              className="p-2 rounded-xl bg-amber-50 text-amber-700 border border-amber-200"
            >
              <Award className="w-4 h-4" />
            </button>
            <button
              onClick={onToggleSound}
              className="p-2 rounded-xl bg-slate-100 text-slate-600"
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mode Navigation Items */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-1 md:pb-0 scrollbar-none">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                onSelectMode(item.id);
                soundManager.playClick();
              }}
              id={`nav-btn-${item.id}`}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                currentMode === item.id
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-slate-100/80 text-slate-600 hover:bg-slate-200/80'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </div>

        {/* Desktop Quick Stats & Controls */}
        <div className="hidden md:flex items-center gap-3">
          {/* Star Counter */}
          <div className="flex items-center gap-1.5 bg-amber-50 px-3 py-1.5 rounded-xl border border-amber-200 text-amber-900 font-bold text-xs shadow-2xs">
            <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
            <span>{totalStars} / 45 Yıldız</span>
          </div>

          {/* Achievements button */}
          <button
            onClick={() => { onOpenAchievements(); soundManager.playClick(); }}
            className="flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 rounded-xl text-xs font-bold transition-colors"
          >
            <Award className="w-4 h-4 text-amber-500" />
            <span>Rozetler ({achievementCount})</span>
          </button>

          {/* Sound Toggle */}
          <button
            onClick={onToggleSound}
            title={soundEnabled ? 'Sesi Kapat' : 'Sesi Aç'}
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4 text-blue-600" /> : <VolumeX className="w-4 h-4 text-slate-400" />}
          </button>
        </div>
      </div>
    </header>
  );
};
