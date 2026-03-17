# GF Ranking App — Design Document

> **Summary**: 골프 코스를 RPG 스탯 시스템으로 수치화하는 플랫폼의 전체 기술 설계
>
> **Project**: GFRankingApps
> **Version**: 0.1.0
> **Author**: -
> **Date**: 2026-03-16
> **Status**: Draft
> **Planning Doc**: [gf-ranking-app.plan.md](../../01-plan/features/gf-ranking-app.plan.md)
> **Requirements**: [requirements.md](../../01-plan/requirements.md)

### Pipeline References

| Phase | Document | Status |
|-------|----------|--------|
| Phase 1 | Schema Definition | ✅ (this doc §3) |
| Phase 2 | Coding Conventions | ❌ (TODO) |
| Phase 3 | UI Wireframes | ✅ (this doc §5) |
| Phase 4 | API Spec | ✅ (this doc §4) |

---

## 1. Overview

### 1.1 Design Goals

- **데이터 정합성**: 100점 산출 알고리즘이 모든 입력 조합에서 0~100 범위를 보장
- **확장 가능성**: 코스 10,000건 이상 지원, 향후 AI 분석 모듈 플러그인 구조
- **다중 플랫폼**: Web(Next.js) + Mobile(React Native) 코드 최대 공유
- **실시간 랭킹**: 평가 제출 즉시 랭킹 보드 반영

### 1.2 Design Principles

- **단일 책임**: 점수 산출 로직은 순수 함수(`lib/scoring/`)로 분리, UI·DB 의존성 없음
- **오픈/클로즈 원칙**: 새 점수 범주 추가 시 기존 로직 수정 없이 확장 가능
- **데이터 정규화 우선**: 이질적 단위(레이팅 숫자 vs 슬라이더 0~10)를 동일 스케일로 변환 후 저장

---

## 2. Architecture

### 2.1 System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENT LAYER                            │
│  ┌──────────────────┐          ┌──────────────────────────────┐ │
│  │  Web App          │          │  Mobile App                  │ │
│  │  Next.js (App     │          │  React Native / Expo         │ │
│  │  Router) + React  │          │  (iOS / Android)             │ │
│  └────────┬─────────┘          └─────────────┬────────────────┘ │
└───────────┼─────────────────────────────────┼───────────────────┘
            │ HTTPS / REST                     │ HTTPS / REST
┌───────────▼─────────────────────────────────▼───────────────────┐
│                         API LAYER                               │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  Node.js / Next.js API Routes  (or FastAPI)              │   │
│  │  REST API + JWT Authentication                           │   │
│  └────────────────────────┬─────────────────────────────────┘   │
└───────────────────────────┼─────────────────────────────────────┘
                            │
┌───────────────────────────▼─────────────────────────────────────┐
│                       BACKEND LAYER                             │
│  ┌─────────────────┐  ┌───────────────┐  ┌──────────────────┐  │
│  │  Course Service  │  │ Ranking Service│  │  User Service    │  │
│  │  (CRUD + eval)   │  │ (Score engine) │  │  (Auth + Profile)│  │
│  └─────────────────┘  └───────────────┘  └──────────────────┘  │
│  ┌─────────────────┐                                            │
│  │  Review Service  │                                           │
│  │  (Reviews + tags)│                                           │
│  └─────────────────┘                                            │
└───────────────────────────┬─────────────────────────────────────┘
                            │
┌───────────────────────────▼─────────────────────────────────────┐
│                        DATA LAYER                               │
│  ┌──────────────────┐              ┌──────────────────────────┐ │
│  │   PostgreSQL      │              │  AWS S3                  │ │
│  │   (Primary DB)    │              │  (Images / PDF exports)  │ │
│  └──────────────────┘              └──────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
```

### 2.2 Data Flow — Course Evaluation Submission

```
User fills evaluation form (8 steps)
        │
        ▼
Client-side validation (range 0~10, required fields)
        │
        ▼
POST /api/evaluations  →  Server validates + normalizes
        │
        ▼
Score Engine: calculatePowerScore(evaluation) → PowerScore
        │
        ▼
INSERT evaluation + scores → PostgreSQL
        │
        ▼
Ranking cache invalidated (course & global ranking)
        │
        ▼
Response: { evaluation_id, power_score, rank }
        │
        ▼
Client renders Radar Chart + Score Card
```

### 2.3 Service Dependencies

| Service | Depends On | Purpose |
|---------|-----------|---------|
| Ranking Service | Course Service | 코스 메타데이터 조회 |
| Review Service | User Service, Course Service | 사용자·코스 외래키 참조 |
| Score Engine | (없음) | 순수 함수, 외부 의존 없음 |
| User Service | Auth Provider (OAuth2) | 소셜 로그인 토큰 검증 |

---

## 3. Data Model (ERD)

### 3.1 Entity Relationship Diagram

```
┌─────────────┐        ┌───────────────────┐        ┌──────────────┐
│    Users    │1      N│    Evaluations    │N      1│   Courses    │
│─────────────│────────│───────────────────│────────│──────────────│
│ user_id  PK │        │ evaluation_id  PK │        │ course_id  PK│
│ name        │        │ user_id        FK │        │ name         │
│ email       │        │ course_id      FK │        │ location     │
│ handicap    │        │ evaluated_at      │        │ designer     │
│ skill_profile│       │ ──────────────────│        │ year_built   │
│ created_at  │        │ (Obstacles FK)    │        │ par          │
└─────────────┘        │ (Strategy FK)     │        │ yardage      │
                       │ (Environment FK)  │        │ course_rating│
                       │ (Experience FK)   │        │ slope_rating │
┌─────────────┐        │ ──────────────────│        └──────┬───────┘
│   Reviews   │        │ (Scores FK)       │               │ 1
│─────────────│        └───────────────────┘               │
│ review_id PK│N     1                                      │ N
│ user_id  FK │──── Users                          ┌────────▼─────┐
│ course_id FK│N     1                             │    Holes     │
│ rating      │──── Courses                        │──────────────│
│ review_text │                                    │ hole_id    PK│
│ created_at  │                                    │ course_id  FK│
└─────────────┘                                    │ hole_number  │
                                                   │ par          │
                                                   │ yardage      │
                                                   │ dogleg_dir   │
                                                   │ elevation_chg│
                                                   └──────────────┘
```

### 3.2 TypeScript Type Definitions

```typescript
// ─── Core Entities ───────────────────────────────────────────────

interface User {
  user_id: string;           // UUID PK
  name: string;
  email: string;
  handicap: number | null;   // 0.0 ~ 54.0
  skill_profile: SkillProfile | null;
  created_at: Date;
  updated_at: Date;
}

interface SkillProfile {
  player_type: PlayerType[];                        // ['Long Course Specialist', ...]
  strength_categories: ScoringCategory[];
  weakness_categories: ScoringCategory[];
  evaluated_courses_count: number;
}

type PlayerType =
  | 'Long Course Specialist'
  | 'Strategy Player'
  | 'Risk Avoider'
  | 'Precision Player';

type ScoringCategory =
  | 'base_difficulty'
  | 'strategy'
  | 'hazard'
  | 'physical'
  | 'immersion';

// ─── Course ──────────────────────────────────────────────────────

interface Course {
  course_id: string;          // UUID PK
  name: string;               // max 100자
  location: string;           // max 200자
  designer: string | null;
  year_built: number | null;  // 1800 ~ 2030
  par: number;                // 54 ~ 74
  yardage: number;            // 3000 ~ 8500
  course_rating: number;      // 55.0 ~ 80.0 (소수점 1자리)
  slope_rating: number;       // 55 ~ 155 (integer)
  effective_length: number;   // 실효 야디지
  number_of_holes: 9 | 18;
  created_at: Date;
  updated_at: Date;
}

interface Hole {
  hole_id: string;
  course_id: string;          // FK → Course
  hole_number: number;        // 1 ~ 18
  par: 3 | 4 | 5;
  yardage: number;
  dogleg_direction: 'left' | 'right' | 'straight' | null;
  elevation_change: number;   // 양수: 오르막, 음수: 내리막 (feet)
}

// ─── Evaluation Sub-tables ────────────────────────────────────────

/** USGA 기준 10개 장애물 (0~10 per field) */
interface ObstacleScores {
  obstacle_id: string;
  evaluation_id: string;
  bunker_score: Score10;
  water_hazard_score: Score10;
  trees_score: Score10;
  rough_score: Score10;
  ob_score: Score10;
  terrain_score: Score10;
  forced_carry_score: Score10;
  wind_score: Score10;
  green_complexity_score: Score10;
  fairway_narrowness_score: Score10;
}

/** 전략성 평가 (0~10 per field) */
interface StrategyMetrics {
  strategy_id: string;
  evaluation_id: string;
  shot_values: Score10;
  risk_reward: Score10;
  shot_variety: Score10;
  routing_strategy: Score10;
}

/** 환경 요소 (0~10 per field) */
interface EnvironmentalFactors {
  env_id: string;
  evaluation_id: string;
  elevation: Score10;
  wind_exposure: Score10;
  fairway_roll: Score10;
  rough_density: Score10;
  green_firmness: Score10;
  green_speed: Score10;
}

/** 경험·몰입도 (0~10 per field) */
interface ExperienceMetrics {
  exp_id: string;
  evaluation_id: string;
  aesthetics: Score10;
  memorability: Score10;
  character: Score10;
  ambience: Score10;
  scenic_value: Score10;
  walkability: Score10;
}

// ─── Evaluation & Scores ─────────────────────────────────────────

interface Evaluation {
  evaluation_id: string;
  user_id: string;
  course_id: string;
  evaluated_at: Date;
  // Relations (joined)
  obstacles?: ObstacleScores;
  strategy?: StrategyMetrics;
  environment?: EnvironmentalFactors;
  experience?: ExperienceMetrics;
  scores?: CourseScores;
}

interface CourseScores {
  score_id: string;
  evaluation_id: string;
  base_difficulty: number;   // 0 ~ 20
  strategy_score: number;    // 0 ~ 20
  hazard_score: number;      // 0 ~ 20
  physical_score: number;    // 0 ~ 20
  immersion_score: number;   // 0 ~ 20
  total_score: number;       // 0 ~ 100
  calculated_at: Date;
}

// ─── Reviews ─────────────────────────────────────────────────────

interface Review {
  review_id: string;
  user_id: string;
  course_id: string;
  rating: Score10;
  difficulty_rating: 'Easy' | 'Fair' | 'Hard' | 'Tour';
  strategy_rating: Score10 | null;
  favorite_hole: number | null;   // 1 ~ 18
  review_text: string | null;     // max 2000자
  play_date: Date | null;
  created_at: Date;
  updated_at: Date;
}

// ─── Utility Types ────────────────────────────────────────────────

type Score10 = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;
type TotalScore = number;  // 0 ~ 100 (float, 소수점 1자리)
```

### 3.3 Database Schema (PostgreSQL)

```sql
-- Users
CREATE TABLE users (
  user_id     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name        VARCHAR(100) NOT NULL,
  email       VARCHAR(255) UNIQUE NOT NULL,
  handicap    DECIMAL(4,1) CHECK (handicap BETWEEN 0 AND 54),
  skill_profile JSONB,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);

-- Courses
CREATE TABLE courses (
  course_id       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name            VARCHAR(100) NOT NULL,
  location        VARCHAR(200) NOT NULL,
  designer        VARCHAR(100),
  year_built      SMALLINT CHECK (year_built BETWEEN 1800 AND 2030),
  par             SMALLINT NOT NULL CHECK (par BETWEEN 54 AND 74),
  yardage         INT NOT NULL CHECK (yardage BETWEEN 3000 AND 8500),
  course_rating   DECIMAL(4,1) NOT NULL CHECK (course_rating BETWEEN 55 AND 80),
  slope_rating    SMALLINT NOT NULL CHECK (slope_rating BETWEEN 55 AND 155),
  effective_length INT CHECK (effective_length BETWEEN 3000 AND 8500),
  number_of_holes SMALLINT NOT NULL DEFAULT 18 CHECK (number_of_holes IN (9,18)),
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX idx_courses_location ON courses(location);
CREATE INDEX idx_courses_name ON courses USING gin(to_tsvector('english', name));

-- Holes
CREATE TABLE holes (
  hole_id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id        UUID NOT NULL REFERENCES courses(course_id) ON DELETE CASCADE,
  hole_number      SMALLINT NOT NULL CHECK (hole_number BETWEEN 1 AND 18),
  par              SMALLINT NOT NULL CHECK (par IN (3,4,5)),
  yardage          INT NOT NULL,
  dogleg_direction VARCHAR(10) CHECK (dogleg_direction IN ('left','right','straight')),
  elevation_change DECIMAL(6,1),
  UNIQUE(course_id, hole_number)
);

-- Evaluations (master)
CREATE TABLE evaluations (
  evaluation_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       UUID NOT NULL REFERENCES users(user_id),
  course_id     UUID NOT NULL REFERENCES courses(course_id),
  evaluated_at  TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, course_id, DATE(evaluated_at))
);
CREATE INDEX idx_evaluations_course ON evaluations(course_id);
CREATE INDEX idx_evaluations_user   ON evaluations(user_id);

-- Obstacle Scores
CREATE TABLE obstacle_scores (
  obstacle_id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  evaluation_id            UUID NOT NULL REFERENCES evaluations(evaluation_id) ON DELETE CASCADE,
  bunker_score             SMALLINT NOT NULL CHECK (bunker_score BETWEEN 0 AND 10),
  water_hazard_score       SMALLINT NOT NULL CHECK (water_hazard_score BETWEEN 0 AND 10),
  trees_score              SMALLINT NOT NULL CHECK (trees_score BETWEEN 0 AND 10),
  rough_score              SMALLINT NOT NULL CHECK (rough_score BETWEEN 0 AND 10),
  ob_score                 SMALLINT NOT NULL CHECK (ob_score BETWEEN 0 AND 10),
  terrain_score            SMALLINT NOT NULL CHECK (terrain_score BETWEEN 0 AND 10),
  forced_carry_score       SMALLINT NOT NULL CHECK (forced_carry_score BETWEEN 0 AND 10),
  wind_score               SMALLINT NOT NULL CHECK (wind_score BETWEEN 0 AND 10),
  green_complexity_score   SMALLINT NOT NULL CHECK (green_complexity_score BETWEEN 0 AND 10),
  fairway_narrowness_score SMALLINT NOT NULL CHECK (fairway_narrowness_score BETWEEN 0 AND 10)
);

-- Strategy Metrics
CREATE TABLE strategy_metrics (
  strategy_id      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  evaluation_id    UUID NOT NULL REFERENCES evaluations(evaluation_id) ON DELETE CASCADE,
  shot_values      SMALLINT NOT NULL CHECK (shot_values BETWEEN 0 AND 10),
  risk_reward      SMALLINT NOT NULL CHECK (risk_reward BETWEEN 0 AND 10),
  shot_variety     SMALLINT NOT NULL CHECK (shot_variety BETWEEN 0 AND 10),
  routing_strategy SMALLINT NOT NULL CHECK (routing_strategy BETWEEN 0 AND 10)
);

-- Environmental Factors
CREATE TABLE environmental_factors (
  env_id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  evaluation_id    UUID NOT NULL REFERENCES evaluations(evaluation_id) ON DELETE CASCADE,
  elevation        SMALLINT NOT NULL CHECK (elevation BETWEEN 0 AND 10),
  wind_exposure    SMALLINT NOT NULL CHECK (wind_exposure BETWEEN 0 AND 10),
  fairway_roll     SMALLINT NOT NULL CHECK (fairway_roll BETWEEN 0 AND 10),
  rough_density    SMALLINT NOT NULL CHECK (rough_density BETWEEN 0 AND 10),
  green_firmness   SMALLINT NOT NULL CHECK (green_firmness BETWEEN 0 AND 10),
  green_speed      SMALLINT NOT NULL CHECK (green_speed BETWEEN 0 AND 10)
);

-- Experience Metrics
CREATE TABLE experience_metrics (
  exp_id        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  evaluation_id UUID NOT NULL REFERENCES evaluations(evaluation_id) ON DELETE CASCADE,
  aesthetics    SMALLINT NOT NULL CHECK (aesthetics BETWEEN 0 AND 10),
  memorability  SMALLINT NOT NULL CHECK (memorability BETWEEN 0 AND 10),
  character     SMALLINT NOT NULL CHECK (character BETWEEN 0 AND 10),
  ambience      SMALLINT NOT NULL CHECK (ambience BETWEEN 0 AND 10),
  scenic_value  SMALLINT NOT NULL CHECK (scenic_value BETWEEN 0 AND 10),
  walkability   SMALLINT NOT NULL CHECK (walkability BETWEEN 0 AND 10)
);

-- Course Scores (computed, cached)
CREATE TABLE course_scores (
  score_id        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  evaluation_id   UUID NOT NULL REFERENCES evaluations(evaluation_id) ON DELETE CASCADE,
  base_difficulty DECIMAL(4,1) NOT NULL CHECK (base_difficulty BETWEEN 0 AND 20),
  strategy_score  DECIMAL(4,1) NOT NULL CHECK (strategy_score BETWEEN 0 AND 20),
  hazard_score    DECIMAL(4,1) NOT NULL CHECK (hazard_score BETWEEN 0 AND 20),
  physical_score  DECIMAL(4,1) NOT NULL CHECK (physical_score BETWEEN 0 AND 20),
  immersion_score DECIMAL(4,1) NOT NULL CHECK (immersion_score BETWEEN 0 AND 20),
  total_score     DECIMAL(5,1) NOT NULL CHECK (total_score BETWEEN 0 AND 100),
  calculated_at   TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX idx_scores_total ON course_scores(total_score DESC);

-- Reviews
CREATE TABLE reviews (
  review_id        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id          UUID NOT NULL REFERENCES users(user_id),
  course_id        UUID NOT NULL REFERENCES courses(course_id),
  rating           SMALLINT NOT NULL CHECK (rating BETWEEN 0 AND 10),
  difficulty_rating VARCHAR(10) CHECK (difficulty_rating IN ('Easy','Fair','Hard','Tour')),
  strategy_rating  SMALLINT CHECK (strategy_rating BETWEEN 0 AND 10),
  favorite_hole    SMALLINT CHECK (favorite_hole BETWEEN 1 AND 18),
  review_text      TEXT CHECK (char_length(review_text) <= 2000),
  play_date        DATE,
  created_at       TIMESTAMPTZ DEFAULT NOW(),
  updated_at       TIMESTAMPTZ DEFAULT NOW()
);
```

---

## 4. Score Engine Specification

> 핵심 비즈니스 로직. 순수 함수로 구현하여 UI·DB와 완전 분리.
> 위치: `src/lib/scoring/powerScore.ts`

### 4.1 Complete Algorithm

```typescript
// src/lib/scoring/powerScore.ts

export interface PowerScoreInput {
  // Base Difficulty
  course_rating: number;      // 55~80
  slope_rating: number;       // 55~155

  // Obstacle Scores (0~10 each)
  obstacles: {
    bunker: number; water_hazard: number; trees: number; rough: number;
    ob: number; terrain: number; forced_carry: number; wind: number;
    green_complexity: number; fairway_narrowness: number;
  };

  // Strategy Metrics (0~10 each)
  strategy: {
    shot_values: number; risk_reward: number;
    shot_variety: number; routing_strategy: number;
  };

  // Environmental Factors (0~10 each)
  environment: {
    elevation: number; wind_exposure: number; fairway_roll: number;
    rough_density: number; green_firmness: number; green_speed: number;
  };

  // Experience Metrics (0~10 each)
  experience: {
    aesthetics: number; memorability: number; character: number;
    ambience: number; scenic_value: number; walkability: number;
  };
}

export interface PowerScoreResult {
  base_difficulty: number;   // 0~20
  strategy_score: number;    // 0~20
  hazard_score: number;      // 0~20
  physical_score: number;    // 0~20
  immersion_score: number;   // 0~20
  total_score: number;       // 0~100
}

const clamp = (val: number, min: number, max: number) =>
  Math.max(min, Math.min(max, val));

const avg = (values: number[]) =>
  values.reduce((a, b) => a + b, 0) / values.length;

const round1 = (val: number) => Math.round(val * 10) / 10;

/**
 * Category 1: Base Difficulty (0~20)
 * Course Rating: normalized to 0~10 (baseline 67, max 77)
 * Slope Rating:  normalized to 0~10 (min 55, max 155, standard 113 → ~5.8)
 */
function calcBaseDifficulty(cr: number, sr: number): number {
  const crScore = clamp((cr - 67) / 10 * 10, 0, 10);
  const srScore = clamp((sr - 55) / 100 * 10, 0, 10);
  return round1(crScore + srScore);
}

/**
 * Category 2: Strategy Score (0~20)
 * AVG of 4 strategy metrics × 2
 */
function calcStrategyScore(s: PowerScoreInput['strategy']): number {
  return round1(avg([s.shot_values, s.risk_reward, s.shot_variety, s.routing_strategy]) * 2);
}

/**
 * Category 3: Hazard Threat Level (0~20)
 * AVG of primary 4 hazards (bunker, water, rough, OB) × 2
 * All 10 obstacle avg for "full hazard mode" (configurable)
 */
function calcHazardScore(o: PowerScoreInput['obstacles']): number {
  const primary = [o.bunker, o.water_hazard, o.rough, o.ob];
  return round1(avg(primary) * 2);
}

/**
 * Category 4: Physical Demand (0~20)
 * AVG of elevation, wind_exposure, rough_density, green_firmness, green_speed × 2
 */
function calcPhysicalScore(e: PowerScoreInput['environment']): number {
  const factors = [e.elevation, e.wind_exposure, e.rough_density, e.green_firmness, e.green_speed];
  return round1(avg(factors) * 2);
}

/**
 * Category 5: Immersion Score (0~20)
 * AVG of all 6 experience metrics × 2
 */
function calcImmersionScore(exp: PowerScoreInput['experience']): number {
  const metrics = [exp.aesthetics, exp.memorability, exp.character, exp.ambience, exp.scenic_value, exp.walkability];
  return round1(avg(metrics) * 2);
}

export function calculatePowerScore(input: PowerScoreInput): PowerScoreResult {
  const base_difficulty = calcBaseDifficulty(input.course_rating, input.slope_rating);
  const strategy_score  = calcStrategyScore(input.strategy);
  const hazard_score    = calcHazardScore(input.obstacles);
  const physical_score  = calcPhysicalScore(input.environment);
  const immersion_score = calcImmersionScore(input.experience);

  const total_score = round1(
    base_difficulty + strategy_score + hazard_score + physical_score + immersion_score
  );

  return { base_difficulty, strategy_score, hazard_score, physical_score, immersion_score, total_score };
}
```

### 4.2 Score Reference Table

| Course | CR | SR | Difficulty | Strategy | Hazard | Physical | Immersion | **Total** |
|--------|----|----|-----------|---------|--------|---------|----------|-----------|
| Pebble Beach | 75.5 | 145 | 17.0 | 18.0 | 16.0 | 15.0 | 19.0 | **85.0** |
| Torrey Pines | 76.3 | 148 | 18.3 | 16.0 | 14.0 | 16.0 | 15.0 | **79.3** |
| Augusta National | 78.1 | 155 | 20.0 | 20.0 | 12.0 | 14.0 | 20.0 | **86.0** |

---

## 5. API Specification

### 5.1 Endpoint List

| Method | Path | Description | Auth |
|--------|------|-------------|:----:|
| `POST` | `/api/auth/register` | 회원가입 | ❌ |
| `POST` | `/api/auth/login` | 로그인 (JWT 발급) | ❌ |
| `GET` | `/api/courses` | 코스 목록 (페이지네이션·검색) | ❌ |
| `POST` | `/api/courses` | 코스 등록 | ✅ |
| `GET` | `/api/courses/:id` | 코스 상세 | ❌ |
| `PUT` | `/api/courses/:id` | 코스 수정 | ✅ |
| `DELETE` | `/api/courses/:id` | 코스 삭제 (soft) | ✅ |
| `POST` | `/api/evaluations` | 코스 평가 제출 | ✅ |
| `GET` | `/api/evaluations/:id` | 평가 상세 | ✅ |
| `GET` | `/api/ranking` | 파워 랭킹 보드 | ❌ |
| `GET` | `/api/ranking?category=hardest` | 카테고리별 랭킹 | ❌ |
| `GET` | `/api/users/me` | 내 프로필 + 스킬 분석 | ✅ |
| `GET` | `/api/users/me/evaluations` | 내 평가 이력 | ✅ |
| `POST` | `/api/reviews` | 리뷰 작성 | ✅ |
| `GET` | `/api/courses/:id/reviews` | 코스 리뷰 목록 | ❌ |
| `GET` | `/api/export/csv` | 전체 코스 CSV | ✅ |
| `GET` | `/api/export/pdf/:courseId` | 단일 코스 PDF | ✅ |

### 5.2 Key Endpoint Specs

#### `POST /api/evaluations`

**Request:**
```json
{
  "course_id": "uuid",
  "obstacles": {
    "bunker_score": 8, "water_hazard_score": 9, "trees_score": 5,
    "rough_score": 7, "ob_score": 3, "terrain_score": 6,
    "forced_carry_score": 8, "wind_score": 9,
    "green_complexity_score": 8, "fairway_narrowness_score": 6
  },
  "strategy": {
    "shot_values": 9, "risk_reward": 10, "shot_variety": 8, "routing_strategy": 9
  },
  "environment": {
    "elevation": 5, "wind_exposure": 9, "fairway_roll": 6,
    "rough_density": 7, "green_firmness": 8, "green_speed": 8
  },
  "experience": {
    "aesthetics": 10, "memorability": 10, "character": 9,
    "ambience": 9, "scenic_value": 10, "walkability": 8
  }
}
```

**Response (201 Created):**
```json
{
  "evaluation_id": "uuid",
  "power_score": {
    "base_difficulty": 17.0,
    "strategy_score": 18.0,
    "hazard_score": 16.0,
    "physical_score": 15.0,
    "immersion_score": 19.0,
    "total_score": 85.0
  },
  "rank": 2
}
```

#### `GET /api/ranking`

**Query Parameters:**
| Param | Type | Default | Options |
|-------|------|---------|---------|
| `category` | string | `overall` | `overall`, `hardest`, `strategic`, `design`, `scenic` |
| `page` | number | `1` | — |
| `limit` | number | `20` | max `100` |
| `location` | string | — | 지역 필터 |

**Response (200 OK):**
```json
{
  "data": [
    {
      "rank": 1,
      "course_id": "uuid",
      "name": "Augusta National",
      "location": "Augusta, GA, USA",
      "total_score": 86.0,
      "scores": {
        "base_difficulty": 20.0,
        "strategy_score": 20.0,
        "hazard_score": 12.0,
        "physical_score": 14.0,
        "immersion_score": 20.0
      }
    }
  ],
  "pagination": { "total": 1247, "page": 1, "limit": 20 }
}
```

### 5.3 Error Response Format

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Obstacle scores must be between 0 and 10",
    "field": "obstacles.bunker_score",
    "details": { "received": 11, "allowed": "0~10" }
  }
}
```

| Code | HTTP | Cause |
|------|------|-------|
| `VALIDATION_ERROR` | 400 | 입력값 범위·형식 오류 |
| `UNAUTHORIZED` | 401 | JWT 누락 또는 만료 |
| `FORBIDDEN` | 403 | 본인 리소스 아닌 수정 시도 |
| `NOT_FOUND` | 404 | 코스·평가 ID 없음 |
| `CONFLICT` | 409 | 동일 날짜 동일 코스 중복 평가 |
| `INTERNAL_ERROR` | 500 | 서버 오류 |

---

## 6. UI/UX Design

### 6.1 Screen Map

```
/                   ← Home (랭킹 보드 + 검색)
├── /courses        ← 코스 목록
│   ├── /courses/new          ← 코스 등록
│   └── /courses/:id          ← 코스 상세
│       └── /courses/:id/evaluate  ← 평가 입력 (8 steps)
├── /ranking        ← 파워 랭킹 보드 (5개 카테고리)
├── /compare        ← 코스 비교 도구
├── /profile        ← 내 프로필 + 스킬 분석
│   └── /profile/evaluations  ← 내 평가 이력
└── /auth
    ├── /auth/login
    └── /auth/register
```

### 6.2 Home Screen Wireframe

```
┌─────────────────────────────────────────────────────┐
│  ⛳ GOLF COURSE POWER RANKING              [Login]  │
├─────────────────────────────────────────────────────┤
│  🔍 Search courses...                    [+ Add]    │
├─────────────────────────────────────────────────────┤
│  TOP RANKED COURSES                                 │
│  ┌───────────────────────────────────────────────┐  │
│  │ #1  Augusta National          86.0 / 100  ████│  │
│  │ #2  Pebble Beach Golf Links   85.0 / 100  ████│  │
│  │ #3  Cypress Point Club        83.0 / 100  ████│  │
│  └───────────────────────────────────────────────┘  │
│                              [View Full Rankings →] │
├─────────────────────────────────────────────────────┤
│  YOUR PLAYER PROFILE                                │
│  Handicap: 8  │  Courses Rated: 12                  │
│  ✅ Strengths: Long Courses, Wind Play              │
│  ⚠️  Weakness: Hazard-Heavy Courses                 │
└─────────────────────────────────────────────────────┘
```

### 6.3 Course Detail Page Wireframe

```
┌─────────────────────────────────────────────────────┐
│  ← Back        Pebble Beach Golf Links              │
│  📍 Pebble Beach, CA  │  Par 72  │  6,828 yds       │
│  Designer: Jack Neville  │  Built: 1919             │
├───────────────────────┬─────────────────────────────┤
│                       │  POWER SCORE                │
│   [RADAR CHART]       │  ████████████████░░  85/100  │
│                       │─────────────────────────────│
│   5개 축 레이더       │  Difficulty  ████████  17   │
│   (Difficulty,        │  Strategy    █████████ 18   │
│    Strategy,          │  Hazard      ████████  16   │
│    Hazard,            │  Physical    ███████   15   │
│    Physical,          │  Immersion   █████████ 19   │
│    Immersion)         │                             │
├───────────────────────┴─────────────────────────────┤
│  OBSTACLE MAP                 [Compare This Course] │
│  Bunkers    ████████  8/10                          │
│  Water      █████████ 9/10                          │
│  Wind       █████████ 9/10                          │
│  ...                                                │
├─────────────────────────────────────────────────────┤
│  REVIEWS (12)                          [+ Review]   │
│  ★★★★★  "Spectacular but brutal wind..."            │
└─────────────────────────────────────────────────────┘
```

### 6.4 Course Comparison Wireframe

```
┌─────────────────────────────────────────────────────┐
│  COURSE COMPARISON                                  │
│  [Pebble Beach ▼]  vs  [Torrey Pines ▼]             │
├─────────────────────────────────────────────────────┤
│           [OVERLAID RADAR CHART]                    │
│           ● Pebble Beach  ○ Torrey Pines            │
├──────────────────────┬──────────────────────────────┤
│ Category             │ Pebble    │ Torrey │ Winner  │
├──────────────────────┼───────────┼────────┼─────────┤
│ Base Difficulty      │   17.0    │  18.3  │ Torrey  │
│ Strategy             │   18.0    │  16.0  │ Pebble  │
│ Hazard               │   16.0    │  14.0  │ Pebble  │
│ Physical             │   15.0    │  16.0  │ Torrey  │
│ Immersion            │   19.0    │  15.0  │ Pebble  │
│ **Total**            │ **85.0**  │**79.3**│ Pebble  │
└──────────────────────┴───────────┴────────┴─────────┘
```

### 6.5 Evaluation Input Flow (8 Steps)

```
Step 1  Course Profile
        ┌──────────────────────────────────────┐
        │ Course Name * _____________________  │
        │ Location    * _____________________  │
        │ Designer      _____________________  │
        │ Year Built    ____  Par *  ___        │
        │ Yardage *   ______  Holes  [9][18]   │
        └──────────────────────────────────────┘

Step 2  Difficulty Metrics
        ┌──────────────────────────────────────┐
        │ Course Rating *   [ 72.3 ]           │
        │ Slope Rating  *   [ 131  ]           │
        │ Effective Length  [ 6828 ]           │
        └──────────────────────────────────────┘

Step 3  Obstacle Assessment  (0 ──●────── 10)
        Bunkers           ○──────────●──  8
        Water Hazards     ○───────────●─  9
        Trees             ○──────●──────  5
        ... (10 items)

Step 4  Strategy Evaluation  (0 ──●────── 10)
        Shot Values       ○────────────●  9
        Risk/Reward       ○─────────────● 10
        Shot Variety      ○───────────●─  8
        Routing Strategy  ○────────────●  9

Step 5  Environmental Factors  (0 ──●────── 10)
        Elevation         ○──────●──────  5
        Wind Exposure     ○────────────●  9
        ... (6 items)

Step 6  Immersion & Experience  (0 ──●────── 10)
        Aesthetics        ○─────────────● 10
        Memorability      ○─────────────● 10
        ... (6 items)

Step 7  Review (Optional)
        Difficulty: [Easy] [Fair] [Hard] [Tour★]
        Favorite Hole: ___
        Review: _________________________________

Step 8  Preview & Submit
        ┌──────────────────────────────────────┐
        │  POWER SCORE PREVIEW                 │
        │  [RADAR CHART PREVIEW]               │
        │  Total: 85.0 / 100                   │
        │       [Edit] [Submit Evaluation ✓]   │
        └──────────────────────────────────────┘
```

---

## 7. Clean Architecture

### 7.1 Layer Structure

```
src/
├── app/                          ← Presentation (Next.js pages)
│   ├── (auth)/
│   │   ├── login/page.tsx
│   │   └── register/page.tsx
│   ├── courses/
│   │   ├── page.tsx              ← 코스 목록
│   │   ├── new/page.tsx          ← 코스 등록
│   │   └── [id]/
│   │       ├── page.tsx          ← 코스 상세
│   │       └── evaluate/page.tsx ← 평가 입력
│   ├── ranking/page.tsx
│   ├── compare/page.tsx
│   └── profile/page.tsx
│
├── features/                     ← Application (Feature modules)
│   ├── course/
│   │   ├── hooks/useCourse.ts
│   │   ├── api/courseApi.ts
│   │   └── types/course.types.ts
│   ├── evaluation/
│   │   ├── hooks/useEvaluation.ts
│   │   ├── api/evaluationApi.ts
│   │   └── components/EvalStepper.tsx
│   ├── ranking/
│   │   ├── hooks/useRanking.ts
│   │   └── api/rankingApi.ts
│   └── player/
│       ├── hooks/usePlayerAnalysis.ts
│       └── api/userApi.ts
│
├── components/                   ← Presentation (Shared UI)
│   ├── ui/
│   │   ├── Button.tsx
│   │   ├── Slider.tsx            ← 0~10 점수 슬라이더
│   │   ├── ScoreBar.tsx          ← 점수 막대
│   │   └── Card.tsx
│   └── charts/
│       ├── RadarChart.tsx        ← Recharts 기반 레이더 차트
│       └── ScoreBreakdown.tsx
│
├── lib/                          ← Infrastructure (pure utils)
│   ├── scoring/
│   │   ├── powerScore.ts         ← 핵심 점수 산출 알고리즘
│   │   └── playerAnalysis.ts    ← 플레이어 스타일 분석
│   └── api/
│       ├── client.ts             ← fetch wrapper
│       └── auth.ts               ← JWT 관리
│
├── services/                     ← Infrastructure (API layer)
│   ├── courseService.ts
│   ├── evaluationService.ts
│   └── rankingService.ts
│
└── types/                        ← Domain (shared types)
    ├── course.ts
    ├── evaluation.ts
    ├── scoring.ts
    └── user.ts
```

### 7.2 Layer Assignment

| Component | Layer | Location |
|-----------|-------|----------|
| `RadarChart` | Presentation | `src/components/charts/` |
| `EvalStepper` | Presentation | `src/features/evaluation/components/` |
| `useEvaluation` | Application | `src/features/evaluation/hooks/` |
| `calculatePowerScore` | Domain/Infra | `src/lib/scoring/powerScore.ts` |
| `evaluationService` | Infrastructure | `src/services/evaluationService.ts` |
| `CourseScores` type | Domain | `src/types/scoring.ts` |

---

## 8. MVP Development Roadmap

### Phase 1 — Core Platform (Month 1)

| Feature | Priority | Effort |
|---------|----------|--------|
| User 회원가입/로그인 (JWT + OAuth) | High | M |
| Course CRUD (등록·수정·삭제·조회) | High | M |
| 8-step 평가 입력 폼 | High | L |
| Score Engine 구현 및 단위 테스트 | High | S |
| Radar Chart 시각화 | High | M |
| Power Ranking 보드 (Overall) | High | M |

**Tech Stack:**
- Frontend: Next.js 14 (App Router) + Tailwind CSS
- Backend: Next.js API Routes
- Database: PostgreSQL (via Supabase or Railway)
- Auth: NextAuth.js (Google OAuth)

### Phase 2 — Analytics & Social (Month 2)

| Feature | Priority |
|---------|----------|
| 코스 비교 도구 (Course vs Course) | High |
| 플레이어 스타일 분석 (강/약점 도출) | High |
| 사용자 리뷰 (텍스트 + 이미지) | Medium |
| 카테고리별 랭킹 (Hardest, Strategic 등) | Medium |
| CSV / PDF 내보내기 | Medium |

### Phase 3 — Mobile App (Month 3)

| Feature | Platform |
|---------|----------|
| 코스 목록 + 랭킹 보드 | iOS + Android |
| 평가 입력 (모바일 최적화 슬라이더) | iOS + Android |
| Radar Chart (touch 제스처) | iOS + Android |

**Tech Stack:** React Native (Expo) + 공유 타입/유틸 패키지

### Infrastructure (AWS)

```
AWS EC2 (API Server)
AWS RDS (PostgreSQL)
AWS CloudFront (CDN)
AWS S3 (이미지, PDF exports)
```

---

## 9. Error Handling

### 9.1 Client-side Validation

```typescript
// Zod schema for evaluation form
const evaluationSchema = z.object({
  course_id: z.string().uuid(),
  obstacles: z.object({
    bunker_score: z.number().int().min(0).max(10),
    // ... all 10 fields
  }),
  strategy: z.object({
    shot_values: z.number().int().min(0).max(10),
    // ... all 4 fields
  }),
  // ...
});
```

### 9.2 Error Codes

| Code | HTTP | Cause | Client Handling |
|------|------|-------|----------------|
| `VALIDATION_ERROR` | 400 | 범위·형식 오류 | 해당 필드 하이라이트 |
| `UNAUTHORIZED` | 401 | JWT 만료 | 로그인 페이지 redirect |
| `NOT_FOUND` | 404 | 코스 없음 | 404 페이지 |
| `CONFLICT` | 409 | 당일 중복 평가 | 토스트 경고 |
| `INTERNAL_ERROR` | 500 | 서버 오류 | 재시도 토스트 |

---

## 10. Security Considerations

- [x] JWT 액세스 토큰 (15min) + 리프레시 토큰 (7day) HttpOnly 쿠키
- [x] 모든 입력 Zod 스키마 검증 (클라이언트·서버 이중 검증)
- [x] SQL Injection: ORM(Prisma) prepared statements 사용
- [x] XSS: review_text HTML 이스케이프 처리
- [x] Rate Limiting: 100 req/min/user (API 미들웨어)
- [x] CORS: 허용 도메인 화이트리스트

---

## 11. Test Plan

### 11.1 Test Scope

| Type | Target | Tool | Coverage |
|------|--------|------|----------|
| Unit | `calculatePowerScore` 함수 | Vitest | 100% |
| Unit | Score normalization 함수들 | Vitest | 100% |
| Unit | `playerAnalysis` 분류 로직 | Vitest | 80%+ |
| Integration | API Endpoints (/evaluations, /ranking) | Supertest | 주요 경로 |
| E2E | 평가 입력 8단계 완료 시나리오 | Playwright | Happy path |
| E2E | 로그인 → 코스 등록 → 평가 제출 → 랭킹 확인 | Playwright | Happy path |

### 11.2 Key Test Cases

- [ ] Course Rating 67 → base_difficulty 점수 = 0 (minimum boundary)
- [ ] Course Rating 77 → base_difficulty 점수 = 10 (maximum boundary)
- [ ] Slope Rating 55 → srScore = 0, Slope 155 → srScore = 10
- [ ] 모든 슬라이더 10점 → total_score = 100 (단, base는 CR/SR 의존)
- [ ] 모든 슬라이더 0점 → total_score ≈ 0
- [ ] 동일 코스 당일 중복 평가 → 409 Conflict 반환

---

## 12. Future Features

### AI Course Analysis (v2.0)

| Feature | Description | Tech |
|---------|-------------|------|
| Difficulty Prediction | 공식 데이터만으로 나머지 점수 예측 | ML Regression |
| Player Performance Prediction | 플레이어 스탯 × 코스 점수 → 예상 스코어 | Collaborative Filtering |
| Shot Strategy Suggestion | 코스 데이터 기반 홀별 클럽·루트 추천 | LLM + RAG |

### Business Model

| Revenue Stream | Description |
|---------------|-------------|
| Premium Analytics | 심층 통계 + 플레이어 분석 월정액 |
| Course Subscriptions | 코스 운영사 공식 프로필 배지 |
| Data Licensing | 미디어·리서치 기관 데이터 제공 |

### Comparable Platforms

| Platform | Domain | GFRanking Equivalent |
|----------|--------|----------------------|
| Untappd | 맥주 평가·수집 | 코스 평가·수집 |
| AllTrails | 하이킹 코스 정보 | 골프 코스 정보 |
| Letterboxd | 영화 평론·랭킹 | 코스 리뷰·랭킹 |

> **포지셔닝**: Golf Course Intelligence Platform

---

## 13. Implementation Order

1. [ ] PostgreSQL 스키마 생성 (§3.3 SQL 실행)
2. [ ] TypeScript 타입 정의 (`src/types/`)
3. [ ] Score Engine 구현 + 단위 테스트 (`src/lib/scoring/`)
4. [ ] API Routes 구현 (courses → evaluations → ranking 순서)
5. [ ] 공통 UI 컴포넌트 (Slider, ScoreBar, Card)
6. [ ] RadarChart 컴포넌트
7. [ ] 평가 입력 8-step Stepper
8. [ ] 랭킹 보드 페이지
9. [ ] 플레이어 분석 페이지
10. [ ] 내보내기(CSV/PDF) 기능

---

## Version History

| Version | Date | Changes | Author |
|---------|------|---------|--------|
| 0.1 | 2026-03-16 | Initial design document | - |
