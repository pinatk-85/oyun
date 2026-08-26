import React from 'react';
import { motion } from 'motion/react';
import { ShapeType } from '../types';
import { soundManager } from '../utils/audio';

interface VisualFractionProps {
  numerator: number;
  denominator: number;
  whole?: number;
  shapeType?: ShapeType;
  selectedSlices?: number[]; // index of selected slices
  interactive?: boolean;
  onSliceToggle?: (index: number) => void;
  size?: number; // px dimension (default: 220)
  highlightColor?: string;
  showLabels?: boolean;
  className?: string;
}

export const VisualFraction: React.FC<VisualFractionProps> = ({
  numerator,
  denominator,
  whole = 0,
  shapeType = 'pizza',
  selectedSlices,
  interactive = false,
  onSliceToggle,
  size = 220,
  highlightColor,
  showLabels = true,
  className = '',
}) => {
  // If selectedSlices not provided, default to selecting the first `numerator` slices
  const activeSlices = selectedSlices !== undefined 
    ? selectedSlices 
    : Array.from({ length: Math.min(numerator, denominator) }, (_, i) => i);

  const handleSliceClick = (index: number) => {
    if (!interactive || !onSliceToggle) return;
    soundManager.playSlice();
    onSliceToggle(index);
  };

  // Helper to generate SVG path for a circular pie slice
  const getSlicePath = (index: number, total: number, radius: number, cx: number, cy: number) => {
    if (total === 1) {
      // Full circle
      return `M ${cx} ${cy - radius} A ${radius} ${radius} 0 1 0 ${cx} ${cy + radius} A ${radius} ${radius} 0 1 0 ${cx} ${cy - radius}`;
    }
    const startAngle = (index * 2 * Math.PI) / total - Math.PI / 2;
    const endAngle = ((index + 1) * 2 * Math.PI) / total - Math.PI / 2;

    const x1 = cx + radius * Math.cos(startAngle);
    const y1 = cy + radius * Math.sin(startAngle);
    const x2 = cx + radius * Math.cos(endAngle);
    const y2 = cy + radius * Math.sin(endAngle);

    const largeArcFlag = endAngle - startAngle <= Math.PI ? '0' : '1';

    return `M ${cx} ${cy} L ${x1} ${y1} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2} ${y2} Z`;
  };

  // Render Pizza Shape
  const renderPizza = (isWholeFull = false) => {
    const cx = size / 2;
    const cy = size / 2;
    const radius = size * 0.44;
    const innerRadius = radius * 0.85;

    return (
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="overflow-visible select-none drop-shadow-md"
      >
        <defs>
          {/* Crust gradient */}
          <radialGradient id="crustGrad" cx="50%" cy="50%" r="50%">
            <stop offset="70%" stopColor="#d97706" />
            <stop offset="100%" stopColor="#92400e" />
          </radialGradient>
          {/* Sauce/Cheese active */}
          <radialGradient id="cheeseActive" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fde047" />
            <stop offset="80%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#ea580c" />
          </radialGradient>
          {/* Empty crust plate */}
          <radialGradient id="plateGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#f1f5f9" />
            <stop offset="100%" stopColor="#cbd5e1" />
          </radialGradient>
        </defs>

        {/* Plate / background base */}
        <circle cx={cx} cy={cy} r={radius + 4} fill="#e2e8f0" stroke="#94a3b8" strokeWidth="2" />

        {/* Slices */}
        {Array.from({ length: denominator }).map((_, idx) => {
          const isSelected = isWholeFull || activeSlices.includes(idx);
          const path = getSlicePath(idx, denominator, radius, cx, cy);
          const innerPath = getSlicePath(idx, denominator, innerRadius, cx, cy);

          // Center angle for topping placement
          const midAngle = ((idx + 0.5) * 2 * Math.PI) / denominator - Math.PI / 2;
          const toppingX = cx + radius * 0.55 * Math.cos(midAngle);
          const toppingY = cy + radius * 0.55 * Math.sin(midAngle);
          const oliveX = cx + radius * 0.3 * Math.cos(midAngle + 0.1);
          const oliveY = cy + radius * 0.3 * Math.sin(midAngle + 0.1);

          return (
            <g
              key={idx}
              onClick={() => handleSliceClick(idx)}
              className={interactive ? 'cursor-pointer transition-transform' : ''}
              id={`pizza-slice-${idx}`}
            >
              {/* Outer crust slice */}
              <path
                d={path}
                fill={isSelected ? 'url(#crustGrad)' : 'url(#plateGrad)'}
                stroke="#78350f"
                strokeWidth="1.5"
                className="transition-colors duration-200"
              />

              {/* Cheese & Sauce inner slice */}
              <path
                d={innerPath}
                fill={isSelected ? (highlightColor || 'url(#cheeseActive)') : '#e2e8f0'}
                stroke={isSelected ? '#b45309' : '#cbd5e1'}
                strokeWidth="1"
                className="transition-colors duration-200"
              />

              {/* Pepperoni & Topping details if selected */}
              {isSelected && (
                <>
                  {/* Pepperoni slice */}
                  <circle
                    cx={toppingX}
                    cy={toppingY}
                    r={Math.max(4, radius * 0.13)}
                    fill="#dc2626"
                    stroke="#991b1b"
                    strokeWidth="1"
                  />
                  <circle
                    cx={toppingX - 1.5}
                    cy={toppingY - 1.5}
                    r={Math.max(1, radius * 0.03)}
                    fill="#fca5a5"
                  />
                  {/* Olive / Basil */}
                  {denominator <= 8 && (
                    <circle
                      cx={oliveX}
                      cy={oliveY}
                      r={Math.max(2.5, radius * 0.07)}
                      fill="#1e293b"
                      stroke="#0f172a"
                      strokeWidth="0.5"
                    />
                  )}
                </>
              )}

              {/* Slice Number / Indicator when interactive or hovered */}
              {interactive && (
                <circle
                  cx={cx + radius * 0.7 * Math.cos(midAngle)}
                  cy={cy + radius * 0.7 * Math.sin(midAngle)}
                  r={8}
                  fill={isSelected ? '#16a34a' : '#94a3b8'}
                  className="opacity-80"
                />
              )}
            </g>
          );
        })}

        {/* Center decorative ring */}
        <circle cx={cx} cy={cy} r={size * 0.04} fill="#92400e" />
      </svg>
    );
  };

  // Render Chocolate Bar Shape
  const renderChocolate = (isWholeFull = false) => {
    // Determine grid layout based on denominator
    let cols = 2;
    let rows = 2;
    if (denominator === 1) { cols = 1; rows = 1; }
    else if (denominator === 2) { cols = 2; rows = 1; }
    else if (denominator === 3) { cols = 3; rows = 1; }
    else if (denominator === 4) { cols = 2; rows = 2; }
    else if (denominator === 5) { cols = 5; rows = 1; }
    else if (denominator === 6) { cols = 3; rows = 2; }
    else if (denominator === 8) { cols = 4; rows = 2; }
    else if (denominator === 9) { cols = 3; rows = 3; }
    else if (denominator === 10) { cols = 5; rows = 2; }
    else if (denominator === 12) { cols = 4; rows = 3; }
    else { cols = denominator; rows = 1; }

    const width = size * 0.92;
    const height = (size * 0.92 * rows) / cols;
    const cellWidth = width / cols;
    const cellHeight = height / rows;

    return (
      <div
        className="flex items-center justify-center p-2"
        style={{ width: size, minHeight: size * 0.7 }}
      >
        <div
          className="grid gap-1 p-2 rounded-xl bg-amber-950/20 border-2 border-amber-900/30 shadow-inner"
          style={{
            gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
            width,
          }}
        >
          {Array.from({ length: denominator }).map((_, idx) => {
            const isSelected = isWholeFull || activeSlices.includes(idx);
            return (
              <motion.button
                key={idx}
                type="button"
                whileHover={interactive ? { scale: 1.05 } : {}}
                whileTap={interactive ? { scale: 0.95 } : {}}
                onClick={() => handleSliceClick(idx)}
                disabled={!interactive}
                id={`chocolate-piece-${idx}`}
                className={`relative rounded-md transition-all duration-200 flex items-center justify-center border ${
                  isSelected
                    ? 'bg-gradient-to-br from-amber-700 via-amber-800 to-amber-900 border-amber-600 shadow-md text-amber-100 font-bold'
                    : 'bg-amber-100/60 border-dashed border-amber-300/80 text-amber-400 opacity-60'
                } ${interactive ? 'cursor-pointer hover:border-amber-400' : 'cursor-default'}`}
                style={{
                  height: Math.max(36, Math.min(65, cellHeight)),
                }}
              >
                {/* Inner embossed chocolate rectangle */}
                {isSelected ? (
                  <div className="w-3/4 h-3/4 rounded border border-amber-600/40 bg-amber-800/40 flex items-center justify-center shadow-inner text-xs">
                    🍫
                  </div>
                ) : (
                  <span className="text-xs">{idx + 1}</span>
                )}
              </motion.button>
            );
          })}
        </div>
      </div>
    );
  };

  // Render Fraction Strip / Bar
  const renderBar = (isWholeFull = false) => {
    const width = size * 0.95;
    return (
      <div className="flex flex-col items-center justify-center py-4" style={{ width: size }}>
        <div
          className="w-full flex h-14 rounded-xl overflow-hidden border-2 border-slate-300 bg-slate-100 shadow-inner"
          style={{ width }}
        >
          {Array.from({ length: denominator }).map((_, idx) => {
            const isSelected = isWholeFull || activeSlices.includes(idx);
            return (
              <button
                key={idx}
                type="button"
                onClick={() => handleSliceClick(idx)}
                disabled={!interactive}
                id={`bar-segment-${idx}`}
                className={`flex-1 flex flex-col items-center justify-center border-r border-slate-300/80 last:border-r-0 transition-all duration-200 ${
                  isSelected
                    ? 'bg-gradient-to-b from-blue-500 to-indigo-600 text-white font-bold shadow-sm'
                    : 'bg-slate-50 text-slate-400 hover:bg-slate-200/50'
                } ${interactive ? 'cursor-pointer' : 'cursor-default'}`}
              >
                <span className="text-xs font-semibold">1/{denominator}</span>
                {interactive && (
                  <div
                    className={`w-2 h-2 rounded-full mt-0.5 ${
                      isSelected ? 'bg-white' : 'bg-slate-300'
                    }`}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  // Render Clean Circle Chart
  const renderCircle = (isWholeFull = false) => {
    const cx = size / 2;
    const cy = size / 2;
    const radius = size * 0.42;

    return (
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="overflow-visible select-none drop-shadow-sm"
      >
        <circle cx={cx} cy={cy} r={radius} fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="2" />
        {Array.from({ length: denominator }).map((_, idx) => {
          const isSelected = isWholeFull || activeSlices.includes(idx);
          const path = getSlicePath(idx, denominator, radius, cx, cy);

          return (
            <path
              key={idx}
              d={path}
              fill={isSelected ? (highlightColor || '#3b82f6') : 'transparent'}
              stroke="#1e293b"
              strokeWidth="1.5"
              onClick={() => handleSliceClick(idx)}
              className={`transition-colors duration-200 ${
                interactive ? 'cursor-pointer hover:opacity-80' : ''
              }`}
              id={`circle-slice-${idx}`}
            />
          );
        })}
      </svg>
    );
  };

  const renderSingleShape = (isFullWhole = false) => {
    switch (shapeType) {
      case 'chocolate':
        return renderChocolate(isFullWhole);
      case 'bar':
        return renderBar(isFullWhole);
      case 'circle':
        return renderCircle(isFullWhole);
      case 'pizza':
      default:
        return renderPizza(isFullWhole);
    }
  };

  const selectedCount = activeSlices.length;

  return (
    <div className={`flex flex-col items-center justify-center ${className}`}>
      {/* Whole Pizzas if whole > 0 */}
      {whole > 0 ? (
        <div className="flex flex-wrap items-center justify-center gap-3">
          {Array.from({ length: whole }).map((_, wIdx) => (
            <div key={`whole-${wIdx}`} className="flex flex-col items-center">
              <div className="scale-75 origin-center">{renderSingleShape(true)}</div>
              <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200 mt-1">
                1 Tam
              </span>
            </div>
          ))}
          {denominator > 0 && numerator > 0 && (
            <div className="flex flex-col items-center">
              <div className="scale-75 origin-center">{renderSingleShape(false)}</div>
              <span className="text-xs font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-200 mt-1">
                {selectedCount}/{denominator}
              </span>
            </div>
          )}
        </div>
      ) : (
        renderSingleShape(false)
      )}

      {/* Numerical Badge & Interactive Counts */}
      {showLabels && (
        <div className="mt-3 flex items-center gap-3">
          <div className="flex items-center gap-2 bg-white/90 backdrop-blur px-3 py-1.5 rounded-xl border border-slate-200 shadow-sm">
            <div className="flex flex-col items-center justify-center text-sm font-bold text-slate-800 leading-tight">
              <span className="text-blue-600 text-base">{selectedCount}</span>
              <span className="w-5 h-0.5 bg-slate-800 rounded-full my-0.5" />
              <span className="text-emerald-600 text-base">{denominator}</span>
            </div>
            <div className="text-xs text-slate-500 border-l border-slate-200 pl-2">
              <div><span className="font-semibold text-blue-600">{selectedCount}</span> Seçili (Pay)</div>
              <div><span className="font-semibold text-emerald-600">{denominator}</span> Toplam (Payda)</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
