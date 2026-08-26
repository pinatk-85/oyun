import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ShapeType, Fraction } from '../types';
import { simplifyFraction, areEquivalent } from '../utils/fractionHelpers';
import { VisualFraction } from './VisualFraction';
import { FractionScale } from './FractionScale';
import { soundManager } from '../utils/audio';
import { BookOpen, Sparkles, Plus, Scale, RefreshCw, Layers } from 'lucide-react';

export const FractionLab: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'visualizer' | 'calculator' | 'guide'>('visualizer');

  // Visualizer state
  const [numerator, setNumerator] = useState<number>(3);
  const [denominator, setDenominator] = useState<number>(4);
  const [shape, setShape] = useState<ShapeType>('pizza');
  const [interactiveSlices, setInteractiveSlices] = useState<number[]>([0, 1, 2]);

  // Calculator / Compare state
  const [f1, setF1] = useState<Fraction>({ numerator: 1, denominator: 3 });
  const [f2, setF2] = useState<Fraction>({ numerator: 2, denominator: 6 });

  const handleNumeratorChange = (val: number) => {
    const clamped = Math.max(1, Math.min(denominator, val));
    setNumerator(clamped);
    setInteractiveSlices(Array.from({ length: clamped }, (_, i) => i));
    soundManager.playClick();
  };

  const handleDenominatorChange = (val: number) => {
    const clamped = Math.max(1, Math.min(12, val));
    setDenominator(clamped);
    const newNum = Math.min(numerator, clamped);
    setNumerator(newNum);
    setInteractiveSlices(Array.from({ length: newNum }, (_, i) => i));
    soundManager.playClick();
  };

  const handleSliceToggle = (idx: number) => {
    setInteractiveSlices((prev) => {
      const next = prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx];
      setNumerator(next.length);
      return next;
    });
  };

  const simplified = simplifyFraction(numerator, denominator);
  const decimalVal = (numerator / denominator).toFixed(2);
  const percentVal = Math.round((numerator / denominator) * 100);

  // Generate equivalent fractions
  const equivalentList: Array<{ n: number; d: number }> = [];
  const base = simplifyFraction(numerator, denominator);
  for (let m = 1; m <= 6; m++) {
    if (base.denominator * m <= 24) {
      equivalentList.push({
        n: base.numerator * m,
        d: base.denominator * m,
      });
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header Navigation Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-2 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-2">
          <button
            onClick={() => { setActiveTab('visualizer'); soundManager.playClick(); }}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm transition-all ${
              activeTab === 'visualizer'
                ? 'bg-blue-600 text-white shadow-md'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>Kesir İnşa Et & İncele</span>
          </button>

          <button
            onClick={() => { setActiveTab('calculator'); soundManager.playClick(); }}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm transition-all ${
              activeTab === 'calculator'
                ? 'bg-blue-600 text-white shadow-md'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Scale className="w-4 h-4" />
            <span>Terazi & Karşılaştırma</span>
          </button>

          <button
            onClick={() => { setActiveTab('guide'); soundManager.playClick(); }}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm transition-all ${
              activeTab === 'guide'
                ? 'bg-blue-600 text-white shadow-md'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>Kesirler Rehberi</span>
          </button>
        </div>

        <div className="text-xs text-slate-400 font-medium px-2">
          🧪 Kesir Laboratuvarı
        </div>
      </div>

      {/* Tab 1: Visualizer Sandbox */}
      {activeTab === 'visualizer' && (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          {/* Controls Column */}
          <div className="md:col-span-5 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-5">
            <h3 className="font-bold text-slate-800 text-lg flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-500" />
              <span>Kesrini Ayarla</span>
            </h3>

            {/* Shape selector */}
            <div>
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-2">
                Görsel Modeli Seç
              </label>
              <div className="grid grid-cols-4 gap-2">
                {[
                  { id: 'pizza', label: 'Pizza', icon: '🍕' },
                  { id: 'chocolate', label: 'Çikolata', icon: '🍫' },
                  { id: 'bar', label: 'Çubuk', icon: '📊' },
                  { id: 'circle', label: 'Daire', icon: '⭕' },
                ].map((s) => (
                  <button
                    key={s.id}
                    onClick={() => { setShape(s.id as ShapeType); soundManager.playClick(); }}
                    className={`flex flex-col items-center justify-center p-2 rounded-xl border text-xs font-medium transition-all ${
                      shape === s.id
                        ? 'border-blue-500 bg-blue-50 text-blue-800 font-bold shadow-sm'
                        : 'border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700'
                    }`}
                  >
                    <span className="text-xl mb-1">{s.icon}</span>
                    <span>{s.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Numerator / Pay control */}
            <div className="bg-blue-50/60 p-4 rounded-xl border border-blue-100 space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm font-bold text-blue-900">Pay (Alınan Dilim Sayısı):</span>
                <span className="text-xl font-extrabold text-blue-600 bg-white px-3 py-0.5 rounded-lg border border-blue-200 shadow-sm">
                  {numerator}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleNumeratorChange(numerator - 1)}
                  className="w-9 h-9 rounded-lg bg-white border border-blue-200 text-blue-700 font-bold text-lg hover:bg-blue-100 active:scale-95 transition-all shadow-sm"
                >
                  -
                </button>
                <input
                  type="range"
                  min={1}
                  max={denominator}
                  value={numerator}
                  onChange={(e) => handleNumeratorChange(parseInt(e.target.value))}
                  className="flex-1 accent-blue-600 cursor-pointer"
                />
                <button
                  onClick={() => handleNumeratorChange(numerator + 1)}
                  className="w-9 h-9 rounded-lg bg-white border border-blue-200 text-blue-700 font-bold text-lg hover:bg-blue-100 active:scale-95 transition-all shadow-sm"
                >
                  +
                </button>
              </div>
            </div>

            {/* Denominator / Payda control */}
            <div className="bg-emerald-50/60 p-4 rounded-xl border border-emerald-100 space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm font-bold text-emerald-900">Payda (Toplam Parça Sayısı):</span>
                <span className="text-xl font-extrabold text-emerald-600 bg-white px-3 py-0.5 rounded-lg border border-emerald-200 shadow-sm">
                  {denominator}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleDenominatorChange(denominator - 1)}
                  className="w-9 h-9 rounded-lg bg-white border border-emerald-200 text-emerald-700 font-bold text-lg hover:bg-emerald-100 active:scale-95 transition-all shadow-sm"
                >
                  -
                </button>
                <input
                  type="range"
                  min={1}
                  max={12}
                  value={denominator}
                  onChange={(e) => handleDenominatorChange(parseInt(e.target.value))}
                  className="flex-1 accent-emerald-600 cursor-pointer"
                />
                <button
                  onClick={() => handleDenominatorChange(denominator + 1)}
                  className="w-9 h-9 rounded-lg bg-white border border-emerald-200 text-emerald-700 font-bold text-lg hover:bg-emerald-100 active:scale-95 transition-all shadow-sm"
                >
                  +
                </button>
              </div>
            </div>

            <p className="text-xs text-slate-500 bg-slate-50 p-2.5 rounded-lg border border-slate-100 text-center">
              💡 Şeklin üzerindeki dilimlere tıklayarak da istediğin parçaları tek tek açıp kapatabilirsin!
            </p>
          </div>

          {/* Visualization & Equivalents Column */}
          <div className="md:col-span-7 space-y-5">
            {/* Interactive Canvas Card */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col items-center justify-center min-h-[300px]">
              <VisualFraction
                numerator={numerator}
                denominator={denominator}
                shapeType={shape}
                selectedSlices={interactiveSlices}
                interactive={true}
                onSliceToggle={handleSliceToggle}
                size={230}
              />
            </div>

            {/* Equivalents & Properties Card */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
              <h4 className="font-bold text-slate-800 text-sm flex items-center gap-2">
                <RefreshCw className="w-4 h-4 text-indigo-600" />
                <span>Denk Kesirler & Özellikler</span>
              </h4>

              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="bg-indigo-50 p-2.5 rounded-xl border border-indigo-100">
                  <div className="text-xs text-indigo-600 font-medium">En Sade Hali</div>
                  <div className="text-lg font-extrabold text-indigo-900 mt-0.5">
                    {simplified.numerator}/{simplified.denominator}
                  </div>
                </div>
                <div className="bg-amber-50 p-2.5 rounded-xl border border-amber-100">
                  <div className="text-xs text-amber-600 font-medium">Ondalık Değeri</div>
                  <div className="text-lg font-extrabold text-amber-900 mt-0.5">
                    {decimalVal}
                  </div>
                </div>
                <div className="bg-rose-50 p-2.5 rounded-xl border border-rose-100">
                  <div className="text-xs text-rose-600 font-medium">Yüzde Karşılığı</div>
                  <div className="text-lg font-extrabold text-rose-900 mt-0.5">
                    %{percentVal}
                  </div>
                </div>
              </div>

              <div>
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-2">
                  Aynı Miktarı Gösteren Denk Kesirler:
                </span>
                <div className="flex flex-wrap gap-2">
                  {equivalentList.map((eq, i) => (
                    <span
                      key={i}
                      className={`px-3 py-1 rounded-lg text-xs font-bold border ${
                        eq.n === numerator && eq.d === denominator
                          ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                          : 'bg-slate-50 text-slate-700 border-slate-200'
                      }`}
                    >
                      {eq.n}/{eq.d}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Compare & Scale Mode */}
      {activeTab === 'calculator' && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
          <div className="text-center max-w-lg mx-auto space-y-1">
            <h3 className="font-bold text-slate-800 text-xl">İki Kesri Teraziye Koy & Karşılaştır</h3>
            <p className="text-xs text-slate-500">
              Sol ve sağ kefedeki kesirleri değiştir, terazinin hangisine doğru eğildiğini veya dengede kaldığını gör!
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4 bg-slate-50 rounded-2xl border border-slate-200">
            {/* Left fraction config */}
            <div className="bg-white p-4 rounded-xl border border-blue-200 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-bold text-blue-700">👈 Sol Kefe Kesri:</span>
                <span className="text-lg font-extrabold text-blue-600 bg-blue-50 px-3 py-0.5 rounded-md">
                  {f1.numerator}/{f1.denominator}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[11px] font-semibold text-slate-500">Pay: {f1.numerator}</label>
                  <input
                    type="range"
                    min={1}
                    max={f1.denominator}
                    value={f1.numerator}
                    onChange={(e) => setF1({ ...f1, numerator: parseInt(e.target.value) })}
                    className="w-full accent-blue-600 cursor-pointer"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-slate-500">Payda: {f1.denominator}</label>
                  <input
                    type="range"
                    min={1}
                    max={12}
                    value={f1.denominator}
                    onChange={(e) => {
                      const d = parseInt(e.target.value);
                      setF1({ denominator: d, numerator: Math.min(f1.numerator, d) });
                    }}
                    className="w-full accent-blue-600 cursor-pointer"
                  />
                </div>
              </div>
            </div>

            {/* Right fraction config */}
            <div className="bg-white p-4 rounded-xl border border-emerald-200 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-bold text-emerald-700">👉 Sağ Kefe Kesri:</span>
                <span className="text-lg font-extrabold text-emerald-600 bg-emerald-50 px-3 py-0.5 rounded-md">
                  {f2.numerator}/{f2.denominator}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[11px] font-semibold text-slate-500">Pay: {f2.numerator}</label>
                  <input
                    type="range"
                    min={1}
                    max={f2.denominator}
                    value={f2.numerator}
                    onChange={(e) => setF2({ ...f2, numerator: parseInt(e.target.value) })}
                    className="w-full accent-emerald-600 cursor-pointer"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-slate-500">Payda: {f2.denominator}</label>
                  <input
                    type="range"
                    min={1}
                    max={12}
                    value={f2.denominator}
                    onChange={(e) => {
                      const d = parseInt(e.target.value);
                      setF2({ denominator: d, numerator: Math.min(f2.numerator, d) });
                    }}
                    className="w-full accent-emerald-600 cursor-pointer"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Scale Component */}
          <FractionScale leftFraction={f1} rightFraction={f2} />
        </div>
      )}

      {/* Tab 3: Guide & Concepts */}
      {activeTab === 'guide' && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
          <div className="border-b border-slate-200 pb-4">
            <h3 className="font-bold text-slate-800 text-xl">Kesirler Konu Rehberi (Evde Kolay Öğrenme)</h3>
            <p className="text-sm text-slate-500">
              Kesirleri anlamak için bilmen gereken tüm sihirli kavramlar burada!
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Guide Card 1 */}
            <div className="p-4 rounded-xl bg-blue-50/70 border border-blue-200 space-y-2">
              <h4 className="font-bold text-blue-950 flex items-center gap-2">
                <span className="text-lg">🍕</span> Pay ve Payda Nedir?
              </h4>
              <p className="text-xs text-blue-900 leading-relaxed">
                Bir kesirde ortadaki çizgiye <strong className="text-blue-950">kesir çizgisi</strong> denir.
              </p>
              <ul className="text-xs text-blue-900 space-y-1 list-disc list-inside">
                <li><strong>Pay (Üst):</strong> Bütünden aldığımız veya boyadığımız parça sayısıdır.</li>
                <li><strong>Payda (Alt):</strong> Bütünün toplam kaç eşit parçaya bölündüğüdür.</li>
              </ul>
            </div>

            {/* Guide Card 2 */}
            <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200 space-y-2">
              <h4 className="font-bold text-amber-950 flex items-center gap-2">
                <span className="text-lg">✨</span> Birim Kesir Nedir?
              </h4>
              <p className="text-xs text-amber-900 leading-relaxed">
                Payı (üstteki sayı) daima <strong>1</strong> olan kesirlere birim kesir denir.
                Örnek: <strong>1/2, 1/3, 1/4, 1/8</strong>. Bir bütünden alınan tek bir dilimdir!
              </p>
            </div>

            {/* Guide Card 3 */}
            <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200 space-y-2">
              <h4 className="font-bold text-emerald-950 flex items-center gap-2">
                <span className="text-lg">⚖️</span> Denk Kesirler Nedir?
              </h4>
              <p className="text-xs text-emerald-900 leading-relaxed">
                Farklı sayılarla yazılsalar bile <strong>aynı büyüklüğü</strong> ifade eden kesirlerdir.
                Örneğin <strong>1/2 pizza</strong> yemek ile <strong>2/4 pizza</strong> yemek tam olarak aynı miktardır!
              </p>
            </div>

            {/* Guide Card 4 */}
            <div className="p-4 rounded-xl bg-purple-50/70 border border-purple-200 space-y-2">
              <h4 className="font-bold text-purple-950 flex items-center gap-2">
                <span className="text-lg">📦</span> Basit ve Bileşik Kesir
              </h4>
              <ul className="text-xs text-purple-900 space-y-1 list-disc list-inside">
                <li><strong>Basit Kesir:</strong> Payı paydasından küçüktür (Örn: 3/4). 1 tamdan azdır.</li>
                <li><strong>Bileşik Kesir:</strong> Payı paydasına eşit veya büyüktür (Örn: 5/4, 4/4).</li>
                <li><strong>Tam Sayılı Kesir:</strong> Yanında tam sayı olan kesirdir (Örn: 1 tam 1/2).</li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
