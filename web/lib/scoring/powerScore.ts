import type {
  ObstacleScores,
  StrategyMetrics,
  EnvironmentalFactors,
  ExperienceMetrics,
  PowerScore,
} from '@/types';

// ─── Helpers ─────────────────────────────────────────────────────
const clamp = (v: number, min: number, max: number) =>
  Math.max(min, Math.min(max, v));
const avg = (vals: number[]) =>
  vals.reduce((a, b) => a + b, 0) / vals.length;
const r1 = (v: number) => Math.round(v * 10) / 10;

// ─── Category 1: Base Difficulty (0~20) ──────────────────────────
// Course Rating: baseline 67, max 77 → 0~10
// Slope Rating:  55~155 → 0~10  (standard 113 → 5.8)
export function calcBaseDifficulty(courseRating: number, slopeRating: number): number {
  const crScore = clamp((courseRating - 67) / 10 * 10, 0, 10);
  const srScore = clamp((slopeRating - 55) / 100 * 10, 0, 10);
  return r1(crScore + srScore);
}

// ─── Category 2: Strategy Score (0~20) ───────────────────────────
export function calcStrategyScore(s: StrategyMetrics): number {
  return r1(avg([s.shot_values, s.risk_reward, s.shot_variety, s.routing_strategy]) * 2);
}

// ─── Category 3: Hazard Threat (0~20) ────────────────────────────
export function calcHazardScore(o: ObstacleScores): number {
  return r1(avg([o.bunker, o.water_hazard, o.rough, o.ob]) * 2);
}

// ─── Category 4: Physical Demand (0~20) ──────────────────────────
export function calcPhysicalScore(e: EnvironmentalFactors): number {
  return r1(avg([e.elevation, e.wind_exposure, e.rough_density, e.green_firmness, e.green_speed]) * 2);
}

// ─── Category 5: Immersion Score (0~20) ──────────────────────────
export function calcImmersionScore(exp: ExperienceMetrics): number {
  return r1(avg([exp.aesthetics, exp.memorability, exp.character, exp.ambience, exp.scenic_value, exp.walkability]) * 2);
}

// ─── Master Function ──────────────────────────────────────────────
export function calculatePowerScore(
  courseRating: number,
  slopeRating: number,
  obstacles: ObstacleScores,
  strategy: StrategyMetrics,
  environment: EnvironmentalFactors,
  experience: ExperienceMetrics,
): PowerScore {
  const base_difficulty = calcBaseDifficulty(courseRating, slopeRating);
  const strategy_score  = calcStrategyScore(strategy);
  const hazard_score    = calcHazardScore(obstacles);
  const physical_score  = calcPhysicalScore(environment);
  const immersion_score = calcImmersionScore(experience);
  const total_score     = r1(base_difficulty + strategy_score + hazard_score + physical_score + immersion_score);

  return { base_difficulty, strategy_score, hazard_score, physical_score, immersion_score, total_score };
}

// ─── Score label helpers ──────────────────────────────────────────
export function scoreColor(score: number, max = 20): string {
  const pct = score / max;
  if (pct >= 0.8) return 'text-emerald-400';
  if (pct >= 0.6) return 'text-green-400';
  if (pct >= 0.4) return 'text-yellow-400';
  return 'text-orange-400';
}

export function totalScoreGrade(total: number): string {
  if (total >= 90) return 'S';
  if (total >= 80) return 'A';
  if (total >= 70) return 'B';
  if (total >= 60) return 'C';
  return 'D';
}

export const CATEGORY_LABELS: Record<keyof PowerScore, string> = {
  base_difficulty: 'Difficulty',
  strategy_score:  'Strategy',
  hazard_score:    'Hazard',
  physical_score:  'Physical',
  immersion_score: 'Immersion',
  total_score:     'Total',
};

export const CATEGORY_COLORS: Record<keyof Omit<PowerScore, 'total_score'>, string> = {
  base_difficulty: '#f97316',
  strategy_score:  '#3b82f6',
  hazard_score:    '#ef4444',
  physical_score:  '#a855f7',
  immersion_score: '#22c55e',
};
