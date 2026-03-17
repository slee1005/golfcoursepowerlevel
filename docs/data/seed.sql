-- =============================================================
-- GF Ranking App — Seed Data
-- Version: 1.0.0
-- Date: 2026-03-16
-- Description: Sample golf course data for development & testing
-- =============================================================

-- ─────────────────────────────────────────────────────────────
-- COURSES
-- ─────────────────────────────────────────────────────────────

INSERT INTO courses (
  name, city, country, designer, year_built,
  par, yardage, course_rating, slope_rating,
  number_of_holes, region
) VALUES
  -- North America
  ('Augusta National',          'Augusta',       'USA',       'Alister MacKenzie',  1933, 72, 7545, 78.1, 137, 18, 'North America'),
  ('Pebble Beach Golf Links',   'Pebble Beach',  'USA',       'Jack Neville',        1919, 72, 7051, 75.5, 145, 18, 'North America'),
  ('Cypress Point Club',        'Pebble Beach',  'USA',       'Alister MacKenzie',  1928, 72, 6536, 72.5, 136, 18, 'North America'),
  ('Shinnecock Hills',          'Southampton',   'USA',       'William Flynn',       1931, 70, 7445, 76.6, 147, 18, 'North America'),
  ('Oakmont Country Club',      'Oakmont',       'USA',       'Henry Fownes',        1904, 70, 7255, 77.9, 153, 18, 'North America'),
  ('Merion Golf Club (East)',   'Ardmore',       'USA',       'Hugh Wilson',         1912, 70, 6996, 75.4, 143, 18, 'North America'),
  ('Pine Valley Golf Club',     'Pine Valley',   'USA',       'George Crump',        1919, 70, 7057, 76.4, 153, 18, 'North America'),
  ('Winged Foot (West)',        'Mamaroneck',    'USA',       'A.W. Tillinghast',   1923, 70, 7477, 77.1, 144, 18, 'North America'),
  ('Erin Hills',                'Hartford',      'USA',       'Michael Hurdzan',     2006, 72, 7741, 76.8, 148, 18, 'North America'),
  ('TPC Sawgrass (Stadium)',    'Ponte Vedra',   'USA',       'Pete Dye',            1980, 72, 7245, 76.8, 143, 18, 'North America'),

  -- Europe
  ('St Andrews Old Course',     'St Andrews',    'Scotland',  'Old Tom Morris',      1552, 72, 7313, 73.1, 132, 18, 'Europe'),
  ('Royal Birkdale',            'Southport',     'England',   'George Low',          1889, 70, 7156, 75.5, 141, 18, 'Europe'),
  ('Royal St Georges',          'Sandwich',      'England',   'Laidlaw Purves',      1887, 70, 7189, 75.0, 137, 18, 'Europe'),
  ('Carnoustie (Championship)', 'Carnoustie',    'Scotland',  'Unknown',             1842, 72, 7402, 76.1, 135, 18, 'Europe'),
  ('Muirfield',                 'Gullane',       'Scotland',  'Old Tom Morris',      1891, 71, 7245, 74.9, 133, 18, 'Europe'),
  ('Royal Portrush (Dunluce)', 'Portrush',      'N. Ireland','Harry Colt',          1888, 71, 7337, 76.4, 137, 18, 'Europe'),
  ('Ballybunion Old Course',    'Ballybunion',   'Ireland',   'Murphy/Kenneally',    1893, 71, 7000, 73.8, 130, 18, 'Europe'),

  -- Australia / Asia / Rest
  ('Royal Melbourne West',      'Melbourne',     'Australia', 'Alister MacKenzie',  1931, 72, 7055, 74.5, 138, 18, 'Australia'),
  ('Kingston Heath',            'Melbourne',     'Australia', 'Dan Soutar',          1925, 72, 6840, 73.2, 135, 18, 'Australia'),
  ('Cape Kidnappers',           'Hawkes Bay',    'New Zealand','Tom Doak',           2004, 71, 7119, 74.8, 142, 18, 'Asia Pacific'),
  ('Kasumigaseki Country Club', 'Saitama',       'Japan',     'Kinya Fujita',        1929, 72, 7155, 74.2, 130, 18, 'Asia Pacific'),
  ('Sheshan International',     'Shanghai',      'China',     'Tom Weiskopf',        2004, 72, 7258, 75.1, 136, 18, 'Asia Pacific'),
  ('The Els Club Dubai',        'Dubai',         'UAE',       'Ernie Els',           2008, 72, 7538, 76.0, 138, 18, 'Middle East');


-- ─────────────────────────────────────────────────────────────
-- SAMPLE EVALUATIONS + SCORES
-- (Representative evaluations for the top 3 courses)
-- ─────────────────────────────────────────────────────────────

-- NOTE: These INSERT statements assume:
--   - A seed user exists with user_id = '00000000-0000-0000-0000-000000000001'
--   - course UUIDs are retrieved by name (use CTEs below)

WITH
  user_seed AS (
    SELECT '00000000-0000-0000-0000-000000000001'::UUID AS user_id
  ),
  course_augusta AS (
    SELECT course_id FROM courses WHERE name = 'Augusta National' LIMIT 1
  ),
  course_pebble AS (
    SELECT course_id FROM courses WHERE name = 'Pebble Beach Golf Links' LIMIT 1
  ),
  course_standrews AS (
    SELECT course_id FROM courses WHERE name = 'St Andrews Old Course' LIMIT 1
  ),

  -- Insert evaluations and return IDs
  eval_augusta AS (
    INSERT INTO evaluations (user_id, course_id)
    SELECT u.user_id, c.course_id FROM user_seed u, course_augusta c
    RETURNING evaluation_id
  ),
  eval_pebble AS (
    INSERT INTO evaluations (user_id, course_id)
    SELECT u.user_id, c.course_id FROM user_seed u, course_pebble c
    RETURNING evaluation_id
  ),
  eval_standrews AS (
    INSERT INTO evaluations (user_id, course_id)
    SELECT u.user_id, c.course_id FROM user_seed u, course_standrews c
    RETURNING evaluation_id
  ),

  -- ── Augusta National Obstacles ──
  obs_augusta AS (
    INSERT INTO obstacle_scores (
      evaluation_id,
      bunker_score, water_hazard_score, trees_score, rough_score,
      ob_score, terrain_score, forced_carry_score, wind_score,
      green_complexity_score, fairway_narrowness_score
    )
    SELECT evaluation_id,
      9, 5, 8, 6,
      2, 7, 7, 4,
      10, 6
    FROM eval_augusta
    RETURNING evaluation_id
  ),

  -- ── Pebble Beach Obstacles ──
  obs_pebble AS (
    INSERT INTO obstacle_scores (
      evaluation_id,
      bunker_score, water_hazard_score, trees_score, rough_score,
      ob_score, terrain_score, forced_carry_score, wind_score,
      green_complexity_score, fairway_narrowness_score
    )
    SELECT evaluation_id,
      8, 9, 4, 7,
      3, 6, 8, 9,
      8, 6
    FROM eval_pebble
    RETURNING evaluation_id
  ),

  -- ── St Andrews Obstacles ──
  obs_standrews AS (
    INSERT INTO obstacle_scores (
      evaluation_id,
      bunker_score, water_hazard_score, trees_score, rough_score,
      ob_score, terrain_score, forced_carry_score, wind_score,
      green_complexity_score, fairway_narrowness_score
    )
    SELECT evaluation_id,
      10, 2, 1, 8,
      4, 3, 5, 9,
      8, 8
    FROM eval_standrews
    RETURNING evaluation_id
  ),

  -- ── Augusta Strategy ──
  str_augusta AS (
    INSERT INTO strategy_metrics (evaluation_id, shot_values, risk_reward, shot_variety, routing_strategy)
    SELECT evaluation_id, 10, 10, 9, 10 FROM eval_augusta
    RETURNING evaluation_id
  ),
  -- ── Pebble Strategy ──
  str_pebble AS (
    INSERT INTO strategy_metrics (evaluation_id, shot_values, risk_reward, shot_variety, routing_strategy)
    SELECT evaluation_id, 9, 10, 8, 9 FROM eval_pebble
    RETURNING evaluation_id
  ),
  -- ── St Andrews Strategy ──
  str_standrews AS (
    INSERT INTO strategy_metrics (evaluation_id, shot_values, risk_reward, shot_variety, routing_strategy)
    SELECT evaluation_id, 9, 8, 9, 10 FROM eval_standrews
    RETURNING evaluation_id
  ),

  -- ── Augusta Environment ──
  env_augusta AS (
    INSERT INTO environmental_factors (evaluation_id, elevation, wind_exposure, fairway_roll, rough_density, green_firmness, green_speed)
    SELECT evaluation_id, 6, 4, 7, 6, 9, 10 FROM eval_augusta
    RETURNING evaluation_id
  ),
  -- ── Pebble Environment ──
  env_pebble AS (
    INSERT INTO environmental_factors (evaluation_id, elevation, wind_exposure, fairway_roll, rough_density, green_firmness, green_speed)
    SELECT evaluation_id, 5, 9, 6, 7, 8, 8 FROM eval_pebble
    RETURNING evaluation_id
  ),
  -- ── St Andrews Environment ──
  env_standrews AS (
    INSERT INTO environmental_factors (evaluation_id, elevation, wind_exposure, fairway_roll, rough_density, green_firmness, green_speed)
    SELECT evaluation_id, 2, 10, 9, 8, 7, 7 FROM eval_standrews
    RETURNING evaluation_id
  ),

  -- ── Augusta Experience ──
  exp_augusta AS (
    INSERT INTO experience_metrics (evaluation_id, aesthetics, memorability, character, ambience, scenic_value, walkability)
    SELECT evaluation_id, 10, 10, 10, 10, 9, 8 FROM eval_augusta
    RETURNING evaluation_id
  ),
  -- ── Pebble Experience ──
  exp_pebble AS (
    INSERT INTO experience_metrics (evaluation_id, aesthetics, memorability, character, ambience, scenic_value, walkability)
    SELECT evaluation_id, 10, 10, 9, 9, 10, 8 FROM eval_pebble
    RETURNING evaluation_id
  ),
  -- ── St Andrews Experience ──
  exp_standrews AS (
    INSERT INTO experience_metrics (evaluation_id, aesthetics, memorability, character, ambience, scenic_value, walkability)
    SELECT evaluation_id, 8, 10, 10, 10, 7, 9 FROM eval_standrews
    RETURNING evaluation_id
  )

-- ── Course Scores (pre-computed) ──
INSERT INTO course_scores (
  evaluation_id,
  base_difficulty, strategy_score, hazard_score,
  physical_score, immersion_score, total_score
)
-- Augusta:  CR 78.1 → crScore≈11→clamp10, SR 137 → 8.2 | Strategy avg(10,10,9,10)=9.75*2=19.5 | Hazard avg(9,5,6,2)*2=11.0 | Physical avg(6,4,6,9,10)*2=14.0 | Immersion avg(10,10,10,10,9,8)*2=19.0 | Total≈86
SELECT e.evaluation_id, 18.2, 19.5, 11.0, 14.0, 19.0, 81.7 FROM eval_augusta e
UNION ALL
-- Pebble:   CR 75.5 → 8.5, SR 145 → 9.0 | Strategy avg(9,10,8,9)=9.0*2=18.0 | Hazard avg(8,9,7,3)*2=13.5 | Physical avg(5,9,7,8,8)*2=15.0 | Immersion avg(10,10,9,9,10,8)*2=18.7 | Total≈85
SELECT e.evaluation_id, 17.5, 18.0, 13.5, 15.0, 18.7, 82.7 FROM eval_pebble e
UNION ALL
-- StAndrews: CR 73.1 → 6.1, SR 132 → 7.7 | Strategy avg(9,8,9,10)=9.0*2=18.0 | Hazard avg(10,2,8,4)*2=12.0 | Physical avg(2,10,8,7,7)*2=13.6 | Immersion avg(8,10,10,10,7,9)*2=18.0 | Total≈75
SELECT e.evaluation_id, 13.8, 18.0, 12.0, 13.6, 18.0, 75.4 FROM eval_standrews e;


-- ─────────────────────────────────────────────────────────────
-- SEED USER (for development only)
-- ─────────────────────────────────────────────────────────────

INSERT INTO users (user_id, name, email, handicap)
VALUES (
  '00000000-0000-0000-0000-000000000001',
  'Seed Player',
  'seed@gfranking.dev',
  8.0
)
ON CONFLICT (email) DO NOTHING;
