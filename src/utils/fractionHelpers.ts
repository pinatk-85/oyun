import confetti from 'canvas-confetti';
import { Fraction } from '../types';

export function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

export function simplifyFraction(n: number, d: number): { numerator: number; denominator: number } {
  if (d === 0) return { numerator: n, denominator: 1 };
  const divisor = gcd(n, d);
  return {
    numerator: n / divisor,
    denominator: d / divisor,
  };
}

export function areEquivalent(n1: number, d1: number, n2: number, d2: number): boolean {
  if (d1 === 0 || d2 === 0) return false;
  return n1 * d2 === n2 * d1;
}

export function fractionValue(f: Fraction): number {
  const whole = f.whole || 0;
  return whole + (f.denominator !== 0 ? f.numerator / f.denominator : 0);
}

export function compareFractions(f1: Fraction, f2: Fraction): number {
  const v1 = fractionValue(f1);
  const v2 = fractionValue(f2);
  if (Math.abs(v1 - v2) < 0.0001) return 0;
  return v1 > v2 ? 1 : -1;
}

export function formatFractionTurkish(f: Fraction): string {
  if (f.whole && f.whole > 0) {
    if (f.numerator === 0) return `${f.whole}`;
    return `${f.whole} tam ${f.numerator}/${f.denominator}`;
  }
  return `${f.numerator}/${f.denominator}`;
}

export function triggerConfetti() {
  try {
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#3b82f6', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6'],
    });
  } catch {
    // Canvas confetti fallback
  }
}

export function triggerBigWinConfetti() {
  try {
    const duration = 2.5 * 1000;
    const end = Date.now() + duration;

    const frame = () => {
      confetti({
        particleCount: 4,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: ['#f59e0b', '#ec4899', '#3b82f6'],
      });
      confetti({
        particleCount: 4,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: ['#10b981', '#8b5cf6', '#ef4444'],
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    };
    frame();
  } catch {
    // Fallback
  }
}

export const ACHIEVEMENTS_LIST = [
  {
    id: 'first_step',
    title: 'İlk Adım',
    description: 'İlk seviyeyi başarıyla tamamla!',
    icon: '🌱',
  },
  {
    id: 'pizza_chef',
    title: 'Pizza Çırağı',
    description: 'Pizza Şefi modunda 5 doğru sipariş teslim et.',
    icon: '🍕',
  },
  {
    id: 'master_chef',
    title: 'Usta Şef',
    description: 'Pizza Şefi modunda 1000 puanın üzerine çık!',
    icon: '👨‍🍳',
  },
  {
    id: 'scale_master',
    title: 'Denge Ustası',
    description: 'Terazi Düellosunda 5 kere art arda doğru bil!',
    icon: '⚖️',
  },
  {
    id: 'equivalent_genius',
    title: 'Denklik Dehası',
    description: 'Denk kesirler seviyelerini 3 yıldızla bitir.',
    icon: '💡',
  },
  {
    id: 'fraction_champion',
    title: 'Kesir Şampiyonu',
    description: 'Tüm macera seviyelerini 3 yıldızla tamamla!',
    icon: '🏆',
  },
];
