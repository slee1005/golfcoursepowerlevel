// ─── Primitive Score Types ────────────────────────────────────────
export type Score10 = number; // 0~10 integer
export type TotalScore = number; // 0~100 float

// ─── Course ───────────────────────────────────────────────────────
export interface Course {
  id: string;
  name: string;
  city: string;
  country: string;
  region: string;
  designer: string | null;
  year_built: number | null;
  par: number;
  yardage: number;
  course_rating: number; // 55.0~80.0
  slope_rating: number;  // 55~155
  number_of_holes: 9 | 18;
}

// ─── Evaluation Sub-metrics ───────────────────────────────────────
export interface ObstacleScores {
  bunker: Score10;
  water_hazard: Score10;
  trees: Score10;
  rough: Score10;
  ob: Score10;
  terrain: Score10;
  forced_carry: Score10;
  wind: Score10;
  green_complexity: Score10;
  fairway_narrowness: Score10;
}

export interface StrategyMetrics {
  shot_values: Score10;
  risk_reward: Score10;
  shot_variety: Score10;
  routing_strategy: Score10;
}

export interface EnvironmentalFactors {
  elevation: Score10;
  wind_exposure: Score10;
  fairway_roll: Score10;
  rough_density: Score10;
  green_firmness: Score10;
  green_speed: Score10;
}

export interface ExperienceMetrics {
  aesthetics: Score10;
  memorability: Score10;
  character: Score10;
  ambience: Score10;
  scenic_value: Score10;
  walkability: Score10;
}

// ─── Power Score ──────────────────────────────────────────────────
export interface PowerScore {
  base_difficulty: number; // 0~20
  strategy_score: number;  // 0~20
  hazard_score: number;    // 0~20
  physical_score: number;  // 0~20
  immersion_score: number; // 0~20
  total_score: TotalScore; // 0~100
}

// ─── Full Evaluation ─────────────────────────────────────────────
export interface Evaluation {
  id: string;
  course_id: string;
  obstacles: ObstacleScores;
  strategy: StrategyMetrics;
  environment: EnvironmentalFactors;
  experience: ExperienceMetrics;
  scores: PowerScore;
  evaluated_at: string;
  review?: Review;
}

export interface Review {
  rating: Score10;
  difficulty_rating: 'Easy' | 'Fair' | 'Hard' | 'Tour';
  review_text: string;
  favorite_hole: number | null;
}

// ─── Course with Score (for ranking) ─────────────────────────────
export interface RankedCourse extends Course {
  scores: PowerScore;
  evaluation_id: string;
}

// ─── Player Analysis ──────────────────────────────────────────────
export type PlayerType =
  | 'Long Course Specialist'
  | 'Strategy Player'
  | 'Risk Avoider'
  | 'Precision Player';

export type ScoringCategory =
  | 'base_difficulty'
  | 'strategy'
  | 'hazard'
  | 'physical'
  | 'immersion';

export interface PlayerProfile {
  handicap: number | null;
  player_types: PlayerType[];
  strengths: ScoringCategory[];
  weaknesses: ScoringCategory[];
  evaluated_count: number;
}

// ─── Ranking Categories ───────────────────────────────────────────
export type RankingCategory =
  | 'overall'
  | 'hardest'
  | 'strategic'
  | 'design'
  | 'scenic';

// ─── Evaluation Form State (8 steps) ─────────────────────────────
export interface EvaluationFormData {
  // Step 1: Course profile (if new course)
  course_id: string;
  // Step 2 handled via course.course_rating & course.slope_rating
  // Steps 3-7
  obstacles: ObstacleScores;
  strategy: StrategyMetrics;
  environment: EnvironmentalFactors;
  experience: ExperienceMetrics;
  // Step 7: optional review
  review: Review;
}
