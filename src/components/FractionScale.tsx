import React from 'react';
import { motion } from 'motion/react';
import { Fraction } from '../types';
import { fractionValue } from '../utils/fractionHelpers';
import { VisualFraction } from './VisualFraction';

interface FractionScaleProps {
  leftFraction: Fraction;
  rightFraction: Fraction;
  showComparisonResult?: boolean;
  className?: string;
}

export const FractionScale: React.FC<FractionScaleProps> = ({
  leftFraction,
  rightFraction,
  showComparisonResult = true,
  className = '',
}) => {
  const leftVal = fractionValue(leftFraction);
  const rightVal = fractionValue(rightFraction);

  // Calculate tilt angle: if left is heavier, left goes down (beam tilts negative)
  const diff = leftVal - rightVal;
  // Map difference to angle between -22 and 22 degrees
  let angle = 0;
  if (Math.abs(diff) < 0.0001) {
    angle = 0;
  } else {
    angle = Math.max(-22, Math.min(22, -diff * 40));
  }

  const isEqual = Math.abs(diff) < 0.0001;
  const isLeftBigger = diff > 0.0001;

  return (
    <div className={`flex flex-col items-center select-none ${className}`}>
      {/* Dynamic Status Banner */}
      {showComparisonResult && (
        <div className="mb-4">
          {isEqual ? (
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-sm border border-emerald-300 shadow-sm"
            >
              <span>✨ TERAZİ DENGEDE!</span>
              <span>({leftFraction.numerator}/{leftFraction.denominator} = {rightFraction.numerator}/{rightFraction.denominator})</span>
            </motion.div>
          ) : isLeftBigger ? (
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-100 text-amber-900 font-bold text-sm border border-amber-300">
              <span>👈 Sol Kefe Daha Ağır / Büyük!</span>
              <span>({leftFraction.numerator}/{leftFraction.denominator} &gt; {rightFraction.numerator}/{rightFraction.denominator})</span>
            </div>
          ) : (
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-100 text-amber-900 font-bold text-sm border border-amber-300">
              <span>Sağ Kefe Daha Ağır / Büyük! 👉</span>
              <span>({leftFraction.numerator}/{leftFraction.denominator} &lt; {rightFraction.numerator}/{rightFraction.denominator})</span>
            </div>
          )}
        </div>
      )}

      {/* SVG Scale Structure */}
      <div className="relative w-full max-w-lg h-72 flex items-center justify-center">
        {/* Scale Base and Fulcrum Stand */}
        <svg
          viewBox="0 0 400 240"
          className="absolute inset-0 w-full h-full pointer-events-none"
        >
          {/* Base Plate */}
          <ellipse cx="200" cy="225" rx="90" ry="12" fill="#94a3b8" />
          <path d="M 140 225 L 185 80 L 215 80 L 260 225 Z" fill="#64748b" />
          {/* Pivot Fulcrum Pin */}
          <circle cx="200" cy="75" r="14" fill="#334155" stroke="#f8fafc" strokeWidth="3" />
        </svg>

        {/* Animated Tilting Beam */}
        <motion.div
          className="absolute top-[65px] w-[340px] h-4 origin-center flex items-center justify-between"
          animate={{ rotate: angle }}
          transition={{ type: 'spring', stiffness: 120, damping: 14 }}
        >
          {/* Beam Bar */}
          <div className="absolute inset-0 bg-gradient-to-r from-amber-600 via-amber-500 to-amber-600 rounded-full shadow-md border border-amber-700" />

          {/* Left Pan Attachment */}
          <div className="relative -ml-4 flex flex-col items-center">
            {/* Hanging String/Chain */}
            <div className="w-0.5 h-16 bg-slate-400 border-l border-dashed border-slate-600" />
            {/* Pan Plate */}
            <div className="w-28 h-6 bg-gradient-to-b from-slate-200 to-slate-400 rounded-b-full border-t-2 border-slate-600 shadow-lg flex items-center justify-center -mt-1">
              <span className="text-[10px] font-bold text-slate-700">
                {leftFraction.numerator}/{leftFraction.denominator}
              </span>
            </div>
            {/* Fraction Visual Object on Left Pan */}
            <div className="absolute -top-16 flex flex-col items-center">
              <VisualFraction
                numerator={leftFraction.numerator}
                denominator={leftFraction.denominator}
                shapeType="pizza"
                size={85}
                showLabels={false}
              />
            </div>
          </div>

          {/* Right Pan Attachment */}
          <div className="relative -mr-4 flex flex-col items-center">
            {/* Hanging String/Chain */}
            <div className="w-0.5 h-16 bg-slate-400 border-l border-dashed border-slate-600" />
            {/* Pan Plate */}
            <div className="w-28 h-6 bg-gradient-to-b from-slate-200 to-slate-400 rounded-b-full border-t-2 border-slate-600 shadow-lg flex items-center justify-center -mt-1">
              <span className="text-[10px] font-bold text-slate-700">
                {rightFraction.numerator}/{rightFraction.denominator}
              </span>
            </div>
            {/* Fraction Visual Object on Right Pan */}
            <div className="absolute -top-16 flex flex-col items-center">
              <VisualFraction
                numerator={rightFraction.numerator}
                denominator={rightFraction.denominator}
                shapeType="pizza"
                size={85}
                showLabels={false}
              />
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};
