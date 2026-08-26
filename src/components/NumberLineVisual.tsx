import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Fraction } from '../types';
import { soundManager } from '../utils/audio';

interface NumberLineVisualProps {
  targetFraction: Fraction;
  maxWhole?: number; // default: 1
  divisions?: number; // e.g. 4 for fourths, 8 for eighths
  interactive?: boolean;
  onSelectFraction?: (fraction: { numerator: number; denominator: number }) => void;
  showHints?: boolean;
  className?: string;
}

export const NumberLineVisual: React.FC<NumberLineVisualProps> = ({
  targetFraction,
  maxWhole = 1,
  divisions = targetFraction.denominator || 4,
  interactive = true,
  onSelectFraction,
  showHints = true,
  className = '',
}) => {
  const [selectedTick, setSelectedTick] = useState<number | null>(null);

  const totalTicks = maxWhole * divisions;

  const handleTickClick = (tickIndex: number) => {
    if (!interactive) return;
    setSelectedTick(tickIndex);
    soundManager.playSlice();
    if (onSelectFraction) {
      onSelectFraction({
        numerator: tickIndex,
        denominator: divisions,
      });
    }
  };

  return (
    <div className={`w-full max-w-xl mx-auto p-4 bg-white rounded-2xl border border-slate-200 shadow-sm ${className}`}>
      {/* Target indicator */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-slate-700">Hedef Kesir:</span>
          <span className="inline-flex items-center px-3 py-1 bg-amber-100 text-amber-900 font-bold rounded-lg text-lg border border-amber-300">
            {targetFraction.numerator}/{targetFraction.denominator}
          </span>
        </div>
        {selectedTick !== null && (
          <div className="flex items-center gap-2">
            <span className="text-sm text-slate-500">Seçtiğin Nokta:</span>
            <span className="inline-flex items-center px-3 py-1 bg-blue-100 text-blue-900 font-bold rounded-lg text-lg border border-blue-300">
              {selectedTick}/{divisions}
            </span>
          </div>
        )}
      </div>

      {/* The Number Line */}
      <div className="relative pt-8 pb-10 px-6">
        {/* Main horizontal axis line */}
        <div className="h-2.5 bg-slate-300 rounded-full w-full relative">
          {/* Progress fill to selected */}
          {selectedTick !== null && (
            <motion.div
              className="absolute left-0 top-0 bottom-0 bg-blue-500 rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${(selectedTick / totalTicks) * 100}%` }}
              transition={{ type: 'spring', bounce: 0.2 }}
            />
          )}
        </div>

        {/* Major End Points: 0 and 1 (or maxWhole) */}
        {Array.from({ length: totalTicks + 1 }).map((_, idx) => {
          const percent = (idx / totalTicks) * 100;
          const isMajor = idx % divisions === 0;
          const wholeVal = idx / divisions;
          const isSelected = selectedTick === idx;

          return (
            <div
              key={idx}
              className="absolute top-8 -translate-x-1/2 flex flex-col items-center cursor-pointer group"
              style={{ left: `calc(${percent}% + ${24 - (percent * 48) / 100}px)` }}
              onClick={() => handleTickClick(idx)}
              id={`numberline-tick-${idx}`}
            >
              {/* Tick line */}
              <div
                className={`w-1 transition-all ${
                  isMajor
                    ? 'h-6 -mt-2.5 bg-slate-800'
                    : 'h-4 -mt-1.5 bg-slate-400 group-hover:bg-blue-500'
                } ${isSelected ? '!bg-blue-600 !w-1.5 !h-7 -mt-3' : ''}`}
              />

              {/* Pin marker if selected */}
              {isSelected && (
                <motion.div
                  initial={{ scale: 0, y: 10 }}
                  animate={{ scale: 1, y: 0 }}
                  className="absolute -top-10 bg-blue-600 text-white text-xs font-bold px-2 py-1 rounded-md shadow-md flex items-center gap-1 z-10"
                >
                  <span>📍 {idx}/{divisions}</span>
                </motion.div>
              )}

              {/* Label underneath */}
              <div className="mt-3 text-center select-none">
                {isMajor ? (
                  <span className="text-base font-extrabold text-slate-800">{wholeVal}</span>
                ) : showHints ? (
                  <span className="text-xs font-medium text-slate-500 group-hover:text-blue-600 transition-colors">
                    {idx}/{divisions}
                  </span>
                ) : (
                  <span className="text-xs text-slate-300">·</span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="text-center text-xs text-slate-500 mt-2 bg-slate-50 py-2 rounded-lg border border-slate-100">
        💡 Çizgi üzerinde 0 ile {maxWhole} arası tam <span className="font-semibold text-slate-700">{divisions} eşit parçaya</span> ayrılmıştır.
      </div>
    </div>
  );
};
