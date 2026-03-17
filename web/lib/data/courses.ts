import type { Course, Evaluation, RankedCourse } from '@/types';
import { calculatePowerScore } from '@/lib/scoring/powerScore';

// ─── Static Course Database ───────────────────────────────────────
export const COURSES: Course[] = [
  { id: '1', name: 'Augusta National',         city: 'Augusta',       country: 'USA',        region: 'North America', designer: 'Alister MacKenzie', year_built: 1933, par: 72, yardage: 7545, course_rating: 78.1, slope_rating: 137, number_of_holes: 18 },
  { id: '2', name: 'Pebble Beach Golf Links',  city: 'Pebble Beach',  country: 'USA',        region: 'North America', designer: 'Jack Neville',       year_built: 1919, par: 72, yardage: 7051, course_rating: 75.5, slope_rating: 145, number_of_holes: 18 },
  { id: '3', name: 'St Andrews Old Course',    city: 'St Andrews',    country: 'Scotland',   region: 'Europe',        designer: 'Old Tom Morris',     year_built: 1552, par: 72, yardage: 7313, course_rating: 73.1, slope_rating: 132, number_of_holes: 18 },
  { id: '4', name: 'Cypress Point Club',       city: 'Pebble Beach',  country: 'USA',        region: 'North America', designer: 'Alister MacKenzie', year_built: 1928, par: 72, yardage: 6536, course_rating: 72.5, slope_rating: 136, number_of_holes: 18 },
  { id: '5', name: 'Royal Melbourne West',     city: 'Melbourne',     country: 'Australia',  region: 'Australia',     designer: 'Alister MacKenzie', year_built: 1931, par: 72, yardage: 7055, course_rating: 74.5, slope_rating: 138, number_of_holes: 18 },
  { id: '6', name: 'Pine Valley Golf Club',    city: 'Pine Valley',   country: 'USA',        region: 'North America', designer: 'George Crump',      year_built: 1919, par: 70, yardage: 7057, course_rating: 76.4, slope_rating: 153, number_of_holes: 18 },
  { id: '7', name: 'Oakmont Country Club',     city: 'Oakmont',       country: 'USA',        region: 'North America', designer: 'Henry Fownes',       year_built: 1904, par: 70, yardage: 7255, course_rating: 77.9, slope_rating: 153, number_of_holes: 18 },
  { id: '8', name: 'Shinnecock Hills',         city: 'Southampton',   country: 'USA',        region: 'North America', designer: 'William Flynn',      year_built: 1931, par: 70, yardage: 7445, course_rating: 76.6, slope_rating: 147, number_of_holes: 18 },
  { id: '9', name: 'TPC Sawgrass (Stadium)',   city: 'Ponte Vedra',   country: 'USA',        region: 'North America', designer: 'Pete Dye',           year_built: 1980, par: 72, yardage: 7245, course_rating: 76.8, slope_rating: 143, number_of_holes: 18 },
  { id: '10', name: 'Winged Foot (West)',      city: 'Mamaroneck',    country: 'USA',        region: 'North America', designer: 'A.W. Tillinghast',  year_built: 1923, par: 70, yardage: 7477, course_rating: 77.1, slope_rating: 144, number_of_holes: 18 },
  { id: '11', name: 'Carnoustie Championship', city: 'Carnoustie',    country: 'Scotland',   region: 'Europe',        designer: 'Old Tom Morris',     year_built: 1842, par: 72, yardage: 7402, course_rating: 76.1, slope_rating: 135, number_of_holes: 18 },
  { id: '12', name: 'Royal Birkdale',          city: 'Southport',     country: 'England',    region: 'Europe',        designer: 'George Low',         year_built: 1889, par: 70, yardage: 7156, course_rating: 75.5, slope_rating: 141, number_of_holes: 18 },
  { id: '13', name: 'Muirfield',               city: 'Gullane',       country: 'Scotland',   region: 'Europe',        designer: 'Old Tom Morris',     year_built: 1891, par: 71, yardage: 7245, course_rating: 74.9, slope_rating: 133, number_of_holes: 18 },
  { id: '14', name: 'Royal Portrush (Dunluce)',city: 'Portrush',      country: 'N. Ireland', region: 'Europe',        designer: 'Harry Colt',         year_built: 1888, par: 71, yardage: 7337, course_rating: 76.4, slope_rating: 137, number_of_holes: 18 },
  { id: '15', name: 'Ballybunion Old Course',  city: 'Ballybunion',   country: 'Ireland',    region: 'Europe',        designer: 'Murphy/Kenneally',   year_built: 1893, par: 71, yardage: 7000, course_rating: 73.8, slope_rating: 130, number_of_holes: 18 },
];

// ─── Sample Evaluations (pre-seeded) ─────────────────────────────
export const EVALUATIONS: Evaluation[] = [
  {
    id: 'eval-1',
    course_id: '1', // Augusta
    obstacles:   { bunker: 9, water_hazard: 5, trees: 8, rough: 6, ob: 2, terrain: 7, forced_carry: 7, wind: 4, green_complexity: 10, fairway_narrowness: 6 },
    strategy:    { shot_values: 10, risk_reward: 10, shot_variety: 9, routing_strategy: 10 },
    environment: { elevation: 6, wind_exposure: 4, fairway_roll: 7, rough_density: 6, green_firmness: 9, green_speed: 10 },
    experience:  { aesthetics: 10, memorability: 10, character: 10, ambience: 10, scenic_value: 9, walkability: 8 },
    scores: calculatePowerScore(78.1, 137,
      { bunker: 9, water_hazard: 5, trees: 8, rough: 6, ob: 2, terrain: 7, forced_carry: 7, wind: 4, green_complexity: 10, fairway_narrowness: 6 },
      { shot_values: 10, risk_reward: 10, shot_variety: 9, routing_strategy: 10 },
      { elevation: 6, wind_exposure: 4, fairway_roll: 7, rough_density: 6, green_firmness: 9, green_speed: 10 },
      { aesthetics: 10, memorability: 10, character: 10, ambience: 10, scenic_value: 9, walkability: 8 },
    ),
    evaluated_at: '2026-03-01',
  },
  {
    id: 'eval-2',
    course_id: '2', // Pebble Beach
    obstacles:   { bunker: 8, water_hazard: 9, trees: 4, rough: 7, ob: 3, terrain: 6, forced_carry: 8, wind: 9, green_complexity: 8, fairway_narrowness: 6 },
    strategy:    { shot_values: 9, risk_reward: 10, shot_variety: 8, routing_strategy: 9 },
    environment: { elevation: 5, wind_exposure: 9, fairway_roll: 6, rough_density: 7, green_firmness: 8, green_speed: 8 },
    experience:  { aesthetics: 10, memorability: 10, character: 9, ambience: 9, scenic_value: 10, walkability: 8 },
    scores: calculatePowerScore(75.5, 145,
      { bunker: 8, water_hazard: 9, trees: 4, rough: 7, ob: 3, terrain: 6, forced_carry: 8, wind: 9, green_complexity: 8, fairway_narrowness: 6 },
      { shot_values: 9, risk_reward: 10, shot_variety: 8, routing_strategy: 9 },
      { elevation: 5, wind_exposure: 9, fairway_roll: 6, rough_density: 7, green_firmness: 8, green_speed: 8 },
      { aesthetics: 10, memorability: 10, character: 9, ambience: 9, scenic_value: 10, walkability: 8 },
    ),
    evaluated_at: '2026-03-05',
  },
  {
    id: 'eval-3',
    course_id: '3', // St Andrews
    obstacles:   { bunker: 10, water_hazard: 2, trees: 1, rough: 8, ob: 4, terrain: 3, forced_carry: 5, wind: 9, green_complexity: 8, fairway_narrowness: 8 },
    strategy:    { shot_values: 9, risk_reward: 8, shot_variety: 9, routing_strategy: 10 },
    environment: { elevation: 2, wind_exposure: 10, fairway_roll: 9, rough_density: 8, green_firmness: 7, green_speed: 7 },
    experience:  { aesthetics: 8, memorability: 10, character: 10, ambience: 10, scenic_value: 7, walkability: 9 },
    scores: calculatePowerScore(73.1, 132,
      { bunker: 10, water_hazard: 2, trees: 1, rough: 8, ob: 4, terrain: 3, forced_carry: 5, wind: 9, green_complexity: 8, fairway_narrowness: 8 },
      { shot_values: 9, risk_reward: 8, shot_variety: 9, routing_strategy: 10 },
      { elevation: 2, wind_exposure: 10, fairway_roll: 9, rough_density: 8, green_firmness: 7, green_speed: 7 },
      { aesthetics: 8, memorability: 10, character: 10, ambience: 10, scenic_value: 7, walkability: 9 },
    ),
    evaluated_at: '2026-03-10',
  },
  {
    id: 'eval-4',
    course_id: '6', // Pine Valley
    obstacles:   { bunker: 10, water_hazard: 6, trees: 9, rough: 10, ob: 8, terrain: 9, forced_carry: 10, wind: 5, green_complexity: 9, fairway_narrowness: 9 },
    strategy:    { shot_values: 10, risk_reward: 9, shot_variety: 9, routing_strategy: 8 },
    environment: { elevation: 7, wind_exposure: 4, fairway_roll: 5, rough_density: 10, green_firmness: 8, green_speed: 9 },
    experience:  { aesthetics: 9, memorability: 10, character: 10, ambience: 9, scenic_value: 8, walkability: 7 },
    scores: calculatePowerScore(76.4, 153,
      { bunker: 10, water_hazard: 6, trees: 9, rough: 10, ob: 8, terrain: 9, forced_carry: 10, wind: 5, green_complexity: 9, fairway_narrowness: 9 },
      { shot_values: 10, risk_reward: 9, shot_variety: 9, routing_strategy: 8 },
      { elevation: 7, wind_exposure: 4, fairway_roll: 5, rough_density: 10, green_firmness: 8, green_speed: 9 },
      { aesthetics: 9, memorability: 10, character: 10, ambience: 9, scenic_value: 8, walkability: 7 },
    ),
    evaluated_at: '2026-03-12',
  },
  {
    id: 'eval-5',
    course_id: '7', // Oakmont
    obstacles:   { bunker: 10, water_hazard: 3, trees: 6, rough: 9, ob: 5, terrain: 7, forced_carry: 6, wind: 5, green_complexity: 10, fairway_narrowness: 8 },
    strategy:    { shot_values: 8, risk_reward: 7, shot_variety: 8, routing_strategy: 7 },
    environment: { elevation: 5, wind_exposure: 5, fairway_roll: 6, rough_density: 9, green_firmness: 10, green_speed: 10 },
    experience:  { aesthetics: 7, memorability: 9, character: 9, ambience: 8, scenic_value: 6, walkability: 7 },
    scores: calculatePowerScore(77.9, 153,
      { bunker: 10, water_hazard: 3, trees: 6, rough: 9, ob: 5, terrain: 7, forced_carry: 6, wind: 5, green_complexity: 10, fairway_narrowness: 8 },
      { shot_values: 8, risk_reward: 7, shot_variety: 8, routing_strategy: 7 },
      { elevation: 5, wind_exposure: 5, fairway_roll: 6, rough_density: 9, green_firmness: 10, green_speed: 10 },
      { aesthetics: 7, memorability: 9, character: 9, ambience: 8, scenic_value: 6, walkability: 7 },
    ),
    evaluated_at: '2026-03-14',
  },
];

// ─── Derived helpers ──────────────────────────────────────────────
export function getCourseById(id: string): Course | undefined {
  return COURSES.find(c => c.id === id);
}

export function getEvaluationByCourseId(courseId: string): Evaluation | undefined {
  return EVALUATIONS.find(e => e.course_id === courseId);
}

export function getRankedCourses(): RankedCourse[] {
  return EVALUATIONS
    .map(ev => {
      const course = getCourseById(ev.course_id);
      if (!course) return null;
      return { ...course, scores: ev.scores, evaluation_id: ev.id };
    })
    .filter(Boolean)
    .sort((a, b) => b!.scores.total_score - a!.scores.total_score) as RankedCourse[];
}
