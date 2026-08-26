export type GameMode = 'adventure' | 'chef' | 'scale' | 'memory' | 'lab';

export type ShapeType = 'pizza' | 'chocolate' | 'bar' | 'circle';

export interface Fraction {
  numerator: number; // Pay
  denominator: number; // Payda
  whole?: number; // Tam kısım (eğer varsa)
}

export interface LevelQuestion {
  id: string;
  title: string;
  instruction: string;
  type: 'select-slices' | 'choose-fraction' | 'numberline' | 'match-equivalent' | 'addition-puzzle' | 'compare';
  targetFraction: Fraction;
  secondaryFraction?: Fraction;
  shapeType?: ShapeType;
  options?: Fraction[];
  correctOptionIndex?: number;
  initialSelectedSlices?: number[];
  hint?: string;
  conceptExplainer?: {
    title: string;
    text: string;
    visualTip?: string;
  };
}

export interface Level {
  id: number;
  title: string;
  subtitle: string;
  category: 'Temel Kesirler' | 'Denk Kesirler' | 'Tam & Bileşik' | 'Karşılaştırma' | 'İşlemler';
  description: string;
  icon: string;
  starsRequired: number;
  questions: LevelQuestion[];
}

export interface ChefOrder {
  id: string;
  customerName: string;
  customerAvatar: string;
  foodType: 'pizza' | 'chocolate' | 'pie';
  targetNumerator: number;
  targetDenominator: number;
  timeLimit: number;
  dialogue: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
  unlockedAt?: string;
}

export interface UserProgress {
  levelStars: Record<number, number>; // levelId -> stars (0-3)
  highScores: {
    chef: number;
    scale: number;
    memory: number;
  };
  totalCorrect: number;
  totalPizzasServed: number;
  achievements: string[];
  soundEnabled: boolean;
}
