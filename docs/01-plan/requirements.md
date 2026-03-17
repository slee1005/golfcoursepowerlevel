# Golf Course Power Ranking App — Software Requirements Specification

> **Document Type**: Software Requirements Specification (SRS)
> **Project**: GFRankingApps
> **Version**: 1.0.0
> **Date**: 2026-03-16
> **Status**: Approved

---

## Table of Contents

1. [Application Overview](#1-application-overview)
2. [User Types](#2-user-types)
3. [Core Functional Requirements](#3-core-functional-requirements)
   - 3.1 Course Database
   - 3.2 Obstacle Assessment System
   - 3.3 Strategy & Level Design Evaluation
   - 3.4 Environmental Factors
   - 3.5 Immersion & Experience Scoring
4. [Power Ranking System](#4-power-ranking-system)
5. [Player Analysis Feature](#5-player-analysis-feature)
6. [Visualization Requirements](#6-visualization-requirements)
7. [Course Ranking System](#7-course-ranking-system)
8. [User Generated Reviews](#8-user-generated-reviews)
9. [Data Export](#9-data-export)
10. [Integration (Optional)](#10-integration-optional)
11. [Platform Requirements](#11-platform-requirements)
12. [UI Requirements](#12-ui-requirements)
13. [Performance Requirements](#13-performance-requirements)
14. [Security Requirements](#14-security-requirements)
15. [Future Features](#15-future-features)
16. [Scoring Reference Example](#16-scoring-reference-example)
17. [Requirements Traceability Matrix](#17-requirements-traceability-matrix)

---

## 1. Application Overview

이 어플리케이션은 골프 코스를 RPG 게임의 스탯 시스템처럼 수치화하여 평가하고 비교할 수 있도록 하는 분석 도구이다.

### 1.1 Core Capabilities

| # | Capability | Description |
|---|-----------|-------------|
| 1 | 골프 코스 난이도 분석 | USGA 공식 지표 기반 객관적 난이도 수치화 |
| 2 | 전략적 코스 설계 평가 | 리스크/리워드, 샷 다양성, 홀 개성 평가 |
| 3 | 환경적 요소 평가 | 실효 거리, 지형 변화, 코스 관리 상태 |
| 4 | 플레이 경험 평가 | 심미성, 기억성, 분위기 수치화 |
| 5 | 개인 플레이 스타일 분석 | 강점·약점 범주 자동 도출 |
| 6 | 코스 랭킹 생성 | 100점 만점 파워 랭킹 보드 |

---

## 2. User Types

### 2.1 Primary Users

| User Type | Characteristics | Key Use Case |
|-----------|----------------|--------------|
| 골프 애호가 | 주 1회 이상 라운드, 코스 수집 성향 | 방문한 코스 평가 및 랭킹 비교 |
| 싱글 핸디캡 플레이어 | 핸디캡 0~9, 데이터 분석 관심 | 코스 전략성 분석, 개인 약점 코스 파악 |
| 골프 코스 리뷰어 | 미디어·블로그 운영, 객관적 지표 필요 | 정량적 리뷰 데이터 생성 및 내보내기 |

### 2.2 Secondary Users

| User Type | Characteristics | Key Use Case |
|-----------|----------------|--------------|
| 골프 코스 설계자 | 벤치마킹 목적 | 경쟁 코스 지표 비교 분석 |
| 골프 미디어 | 콘텐츠 소재 발굴 | 랭킹 데이터 기반 기사 작성 |
| 골프 커뮤니티 | 커뮤니티 내 정보 공유 | 코스 평가 공유, 추천 기능 활용 |

---

## 3. Core Functional Requirements

### 3.1 Course Database

앱은 골프 코스 정보를 저장하고 관리할 수 있어야 한다.

#### 3.1.1 Course Profile Fields

| Field | Type | Required | Validation | Description |
|-------|------|:--------:|-----------|-------------|
| `course_name` | String | ✅ | max 100자 | 코스 공식 명칭 |
| `location` | String | ✅ | max 200자 | 국가/도시/주소 |
| `designer` | String | ❌ | max 100자 | 코스 설계자 이름 |
| `year_built` | Integer | ❌ | 1800~2030 | 개장 연도 |
| `total_yardage` | Integer | ✅ | 3000~8500 | 스코어카드 총 야디지 |
| `par` | Integer | ✅ | 54~74 | 총 파 |
| `number_of_holes` | Integer | ✅ | 9 or 18 | 홀 수 |

#### 3.1.2 Difficulty Metrics Fields

| Field | Type | Required | Validation | Description |
|-------|------|:--------:|-----------|-------------|
| `course_rating` | Float | ✅ | 55.0~80.0, 소수점 1자리 | USGA 코스 레이팅 |
| `slope_rating` | Integer | ✅ | 55~155 | USGA 슬로프 레이팅 |
| `effective_playing_length` | Integer | ✅ | 3000~8500 | 실효 플레이 야디지 |
| `green_speed` | Float | ❌ | 6.0~15.0 (Stimpmeter) | 그린 스피드 (옵션) |
| `course_conditioning` | Integer | ❌ | 0~10 | 코스 관리 상태 점수 |

#### 3.1.3 Required Operations (CRUD)

| ID | Operation | Description | Priority |
|----|-----------|-------------|----------|
| FR-DB-01 | Create | 새 코스 등록 | High |
| FR-DB-02 | Read | 코스 상세 조회 | High |
| FR-DB-03 | Update | 코스 정보 수정 | High |
| FR-DB-04 | Delete | 코스 삭제 (soft delete) | Medium |
| FR-DB-05 | Search | 이름/지역 기반 코스 검색 | High |
| FR-DB-06 | List | 페이지네이션 목록 조회 | High |

---

### 3.2 Obstacle Assessment System

USGA 기준 10개 장애물 범주를 0~10 점수로 평가한다.

#### 3.2.1 Obstacle Categories

| ID | Category | Korean | Scale | Description |
|----|----------|--------|-------|-------------|
| OBS-01 | Bunkers | 벙커 | 0~10 | 벙커 수, 위치, 탈출 난이도 |
| OBS-02 | Water Hazards | 워터 해저드 | 0~10 | 연못·강·바다 위협도 |
| OBS-03 | Trees | 나무 | 0~10 | 전략 방해 정도 |
| OBS-04 | Rough Difficulty | 러프 난이도 | 0~10 | 러프 두께와 벗어나기 어려운 정도 |
| OBS-05 | Out of Bounds | OB | 0~10 | OB 구역 빈번도 및 위협 수준 |
| OBS-06 | Terrain Difficulty | 지형 난이도 | 0~10 | 경사·고저차 영향 |
| OBS-07 | Forced Carries | 강제 캐리 | 0~10 | 해저드 강제 넘기기 빈도 |
| OBS-08 | Wind Exposure | 바람 노출도 | 0~10 | 오픈 코스 바람 영향 |
| OBS-09 | Green Complexity | 그린 복잡도 | 0~10 | 그린 굴곡, 경사, 핀 위치 다양성 |
| OBS-10 | Fairway Narrowness | 페어웨이 좁음 | 0~10 | 안전 착지 구역 너비 |

#### 3.2.2 Obstacle Input Requirements

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-OBS-01 | 10개 장애물 항목 각각 0~10 슬라이더 입력 | High |
| FR-OBS-02 | 각 항목에 기준 설명 툴팁 제공 | High |
| FR-OBS-03 | 장애물 평균 점수 즉시 표시 | Medium |
| FR-OBS-04 | 미입력 항목 표시 및 완료 전 제출 방지 | High |

---

### 3.3 Strategy & Level Design Evaluation

사용자가 코스 전략성을 평가할 수 있어야 한다.

#### 3.3.1 Shot Values & Options Metrics

| ID | Metric | Korean | Scale | Description |
|----|--------|--------|-------|-------------|
| SV-01 | Risk / Reward Design | 리스크/리워드 설계 | 0~10 | 공격적 플레이 보상 구조 |
| SV-02 | Multiple Shot Options | 다양한 샷 선택지 | 0~10 | 거리·방향별 복수 루트 존재 여부 |
| SV-03 | Shot Creativity | 샷 창의성 요구도 | 0~10 | 다양한 구질·클럽 선택 요구 정도 |
| SV-04 | Strategic Routing | 전략적 동선 | 0~10 | 홀 간 연계 전략 구성의 질 |

#### 3.3.2 Design Variety Metrics

| ID | Metric | Korean | Scale | Description |
|----|--------|--------|-------|-------------|
| DV-01 | Dogleg Variety | 도그렉 다양성 | 0~10 | 좌/우/직선 홀 균형 |
| DV-02 | Hole Length Variety | 홀 거리 다양성 | 0~10 | 파3·4·5 다양한 거리 분포 |
| DV-03 | Hazard Placement Variety | 해저드 배치 다양성 | 0~10 | 홀마다 다른 해저드 위치 패턴 |
| DV-04 | Green Design Variety | 그린 디자인 다양성 | 0~10 | 그린 형태·크기·굴곡 다양성 |

#### 3.3.3 Strategy Evaluation Requirements

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-STR-01 | Shot Values 4개 항목 슬라이더 입력 | High |
| FR-STR-02 | Design Variety 4개 항목 슬라이더 입력 | High |
| FR-STR-03 | 전략 점수 소계(0~40 → 0~20 환산) 즉시 표시 | Medium |

---

### 3.4 Environmental Factors

환경 요소 평가 기능

#### 3.4.1 Environmental Metrics

| ID | Metric | Korean | Input Type | Scale/Unit | Required |
|----|--------|--------|------------|------------|:--------:|
| ENV-01 | Elevation Changes | 고도 변화 | Slider | 0~10 | ✅ |
| ENV-02 | Wind Exposure | 바람 노출도 | Slider | 0~10 | ✅ |
| ENV-03 | Forced Carry Difficulty | 강제 캐리 난이도 | Slider | 0~10 | ✅ |
| ENV-04 | Fairway Roll | 페어웨이 구름 정도 | Slider | 0~10 | ✅ |
| ENV-05 | Rough Thickness | 러프 두께 | Slider | 0~10 | ✅ |
| ENV-06 | Green Firmness | 그린 경도 | Slider | 0~10 | ✅ |

---

### 3.5 Immersion & Experience Scoring

플레이 경험을 평가하는 요소

#### 3.5.1 Immersion Metrics

| ID | Metric | Korean | Scale | Description |
|----|--------|--------|-------|-------------|
| IMM-01 | Aesthetic Beauty | 심미적 아름다움 | 0~10 | 코스 경관, 자연환경 |
| IMM-02 | Memorability | 기억에 남는 정도 | 0~10 | 라운드 후 기억되는 홀·장면 수 |
| IMM-03 | Course Character | 코스 개성 | 0~10 | 고유한 역사·스토리·전통 |
| IMM-04 | Ambience | 분위기 | 0~10 | 전반적인 플레이 환경·공기감 |
| IMM-05 | Scenic Value | 경치 가치 | 0~10 | 라운드 중 뷰포인트 품질 |
| IMM-06 | Walkability | 도보 친화성 | 0~10 | 카트 없이 걷기 적합한 정도 |

---

## 4. Power Ranking System

앱은 코스 평가 데이터를 기반으로 100점 만점 종합 점수를 자동 계산해야 한다.

### 4.1 Scoring Structure Overview

```
┌─────────────────────────────────────────────────────┐
│              TOTAL POWER SCORE (100점)              │
├──────────┬──────────┬──────────┬────────────────────┤
│  Base    │ Strategy │  Hazard  │  Physical  │  Map  │
│Difficulty│  Score   │  Threat  │  Demand    │Design │
│  20점    │  20점    │  20점    │  20점      │  20점 │
└──────────┴──────────┴──────────┴────────────┴───────┘
```

### 4.2 Category 1: Base Difficulty (20점)

| Source | Input | Normalization Formula | Output |
|--------|-------|-----------------------|--------|
| Course Rating | Float (e.g., 72.3) | `clamp((rating - 67) / 10 × 10, 0, 10)` | 0~10점 |
| Slope Rating | Integer (55~155) | `(slope - 55) / 100 × 10` | 0~10점 |

```
Base Difficulty Score = CourseRatingScore + SlopeRatingScore
                      = max 20점
```

**Reference:**
- Course Rating 77+ → 10점, 67 이하 → 0점
- Slope Rating 155 → 10점, 55 → 0점, Standard(113) → 5.8점

### 4.3 Category 2: Strategy Score (20점)

| Sub-metric | Source | Weight |
|-----------|--------|--------|
| Shot Values & Options | SV-01 ~ SV-04 평균 | 50% (10점) |
| Design Variety | DV-01 ~ DV-04 평균 | 50% (10점) |

```
Strategy Score = (avg(SV-01~04) / 10 × 10) + (avg(DV-01~04) / 10 × 10)
              = max 20점
```

### 4.4 Category 3: Hazard Threat Level (20점)

| Sub-metric | Source | Weight |
|-----------|--------|--------|
| Bunker Score | OBS-01 | 25% |
| Water Hazards | OBS-02 | 25% |
| Rough Difficulty | OBS-04 | 25% |
| OB Presence | OBS-05 | 25% |

```
Hazard Score = avg(OBS-01, OBS-02, OBS-04, OBS-05) / 10 × 20
             = max 20점
```

> Note: 전체 장애물(OBS-01~10) 평균으로 확장 가능 (설정으로 전환)

### 4.5 Category 4: Physical Demand (20점)

| Sub-metric | Source | Weight |
|-----------|--------|--------|
| Effective Playing Length | `effective_yardage` 정규화 | 40% (8점) |
| Elevation Changes | ENV-01 | 20% (4점) |
| Green Speed | `green_speed` 정규화 (optional) | 20% (4점) |
| Course Conditioning | `course_conditioning` | 20% (4점) |

```
Effective Length Score = clamp((yardage - 5500) / 2500 × 8, 0, 8)
Physical Score = LengthScore + (ENV-01 / 10 × 4) + GreenScore + ConditionScore
              = max 20점
```

### 4.6 Category 5: Map Design & Immersion (20점)

| Sub-metric | Source | Weight |
|-----------|--------|--------|
| Aesthetics | IMM-01, IMM-05 평균 | 50% (10점) |
| Hole Uniqueness / Character | IMM-02, IMM-03, IMM-04 평균 | 50% (10점) |

```
Immersion Score = avg(IMM-01, IMM-05) / 10 × 10
               + avg(IMM-02, IMM-03, IMM-04) / 10 × 10
               = max 20점
```

### 4.7 Final Score Calculation

```typescript
// Pseudocode
function calculatePowerScore(evaluation: CourseEvaluation): PowerScore {
  const baseDifficulty = normalizeRating(cr) + normalizeSlope(sr);         // 0~20
  const strategy       = avgShotValues + avgDesignVariety;                  // 0~20
  const hazard         = avgHazards * 2;                                    // 0~20
  const physical       = lengthScore + elevScore + greenScore + condScore;  // 0~20
  const immersion      = avgAesthetics + avgCharacter;                      // 0~20

  return {
    baseDifficulty,
    strategy,
    hazard,
    physical,
    immersion,
    total: baseDifficulty + strategy + hazard + physical + immersion        // 0~100
  };
}
```

---

## 5. Player Analysis Feature

사용자의 플레이 스타일을 분석하는 기능

### 5.1 Player Type Classification

앱이 사용자가 평가한 코스들의 점수 패턴을 분석하여 플레이어 유형을 자동 도출한다.

| Player Type | Detection Logic | Description |
|-------------|----------------|-------------|
| **Long Course Specialist** | Physical Demand 고득점 코스에서 평균 이상 평가 | 긴 코스·체력 요구 코스 선호 |
| **Strategy Player** | Strategy Score 중시, 복잡한 코스 선호 | 전략적 설계 코스 고평가 |
| **Risk Avoider** | Hazard Threat 낮은 코스 선호, 안전한 플레이 | 해저드 적은 코스에서 만족도 높음 |
| **Precision Player** | Green Complexity·Fairway Narrowness 고점수 코스 선호 | 정확도 요구 코스에서 높은 만족도 |

### 5.2 Weakness Detection

사용자가 낮게 평가한(또는 어렵게 느낀) 코스 패턴을 분석하여 약점 범주를 도출한다.

```
Example Output:
──────────────────────────────────────
⚠ Weakness Detected
  User struggles on:
  • Hazard-heavy courses (avg score vs yours: -12pts)
  • Narrow fairways (OBS-10 high-rated courses)
  • Fast greens (Green Speed > 11 Stimp)
──────────────────────────────────────
```

### 5.3 Player Analysis Requirements

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-PA-01 | 최소 3개 코스 평가 후 플레이어 타입 분석 활성화 | High |
| FR-PA-02 | 5개 범주별 레이더 차트로 플레이어 강/약점 시각화 | High |
| FR-PA-03 | "이 코스는 당신에게 어떤 도전?" 코스별 맞춤 분석 제공 | Medium |
| FR-PA-04 | 플레이어 타입 배지(Badge) UI 표시 | Low |

---

## 6. Visualization Requirements

앱은 데이터를 시각적으로 표시해야 한다.

### 6.1 Radar Chart (Hexagon Stat)

```
         Difficulty (20)
              ●
        ●─────────●
   Experience         Strategy
   (20)         ✦     (20)
        ●─────────●
    Physical        Hazard
    (20)             (20)
```

| Requirement | Description | Priority |
|------------|-------------|----------|
| FR-VIZ-01 | 5개 범주(Difficulty, Strategy, Hazard, Physical, Design) 레이더 차트 | High |
| FR-VIZ-02 | 마우스 오버 시 각 꼭짓점 세부 점수 툴팁 표시 | Medium |
| FR-VIZ-03 | 코스 비교 시 2개 레이더 차트 오버레이 | Medium |
| FR-VIZ-04 | 모바일 반응형 차트 렌더링 (터치 지원) | High |

### 6.2 Leaderboard Ranking

| Requirement | Description | Priority |
|------------|-------------|----------|
| FR-VIZ-05 | Top Courses 목록 (종합 점수 상위) | High |
| FR-VIZ-06 | Hardest Courses 목록 (Base Difficulty 상위) | High |
| FR-VIZ-07 | Most Strategic Courses 목록 | Medium |
| FR-VIZ-08 | 점수 막대 그래프와 함께 표시 | Medium |

### 6.3 Comparison Tool

| Requirement | Description | Priority |
|------------|-------------|----------|
| FR-VIZ-09 | Course vs Course: 두 코스 범주별 점수 비교 테이블 | High |
| FR-VIZ-10 | Course vs Personal Skill: 플레이어 강점 vs 코스 요구도 비교 | Medium |
| FR-VIZ-11 | 비교 결과 "이 코스에서 예상 난이도" 텍스트 요약 | Low |

---

## 7. Course Ranking System

앱은 코스를 다양한 기준으로 정렬하고 필터링할 수 있어야 한다.

### 7.1 Ranking Categories

| Ranking | Sort Key | Description |
|---------|----------|-------------|
| Overall Score | `total_score` DESC | 종합 파워 랭킹 |
| Hardest Course | `base_difficulty` DESC | 순수 난이도 기준 |
| Most Strategic Course | `strategy_score` DESC | 전략적 설계 기준 |
| Best Designed Course | `immersion_score` DESC | 디자인·몰입도 기준 |
| Most Scenic Course | avg(IMM-01, IMM-05) DESC | 경관 아름다움 기준 |

### 7.2 Filter & Sort Requirements

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-RNK-01 | 5개 랭킹 카테고리 탭 전환 | High |
| FR-RNK-02 | 지역(국가/도시) 필터 | Medium |
| FR-RNK-03 | 점수 범위 슬라이더 필터 (e.g., 70~100점만 표시) | Medium |
| FR-RNK-04 | 최소 n개 평가 이상 코스만 표시 필터 | Low |
| FR-RNK-05 | 검색창에서 코스명 빠른 검색 | High |

---

## 8. User Generated Reviews

사용자가 코스를 평가할 수 있어야 한다.

### 8.1 Review Input Fields

| Field | Type | Required | Description |
|-------|------|:--------:|-------------|
| `score_entry` | Integer (0~10) | ✅ | 사용자 개인 체감 난이도 총점 |
| `review_text` | Text (max 2000자) | ❌ | 자유 형식 리뷰 |
| `difficulty_rating` | Enum (Easy/Fair/Hard/Tour) | ✅ | 체감 난이도 레이블 |
| `favorite_hole` | Integer (1~18) | ❌ | 가장 인상적인 홀 번호 |
| `play_date` | Date | ❌ | 라운드 날짜 |
| `weather_conditions` | Enum | ❌ | 날씨 조건 (Clear/Windy/Rain 등) |

### 8.2 Review Requirements

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-REV-01 | 코스 상세 페이지에서 리뷰 작성 | High |
| FR-REV-02 | 본인 작성 리뷰 수정·삭제 | High |
| FR-REV-03 | 리뷰 목록 최신순·유용순 정렬 | Medium |
| FR-REV-04 | 리뷰에 이미지 첨부 (max 5장) | Low |

---

## 9. Data Export

사용자는 데이터를 내보낼 수 있어야 한다.

### 9.1 Export Formats

| Format | Content | Priority |
|--------|---------|----------|
| **CSV** | 코스 목록 + 5개 범주 점수 + 총점 + 세부 지표 | High |
| **Excel (.xlsx)** | CSV 내용 + 레이더 차트 임베드 + 서식 | Medium |
| **PDF Report** | 코스 프로필 카드, 레이더 차트, 점수 분석, 플레이어 분석 요약 | Medium |

### 9.2 Export Example (PDF Report Structure)

```
┌─────────────────────────────────────────┐
│   COURSE POWER RANKING REPORT           │
│   Generated: 2026-03-16                 │
├─────────────────────────────────────────┤
│ Course: Pebble Beach Golf Links         │
│ Location: Pebble Beach, CA, USA         │
│ Designer: Jack Neville & Douglas Grant  │
├─────────────────────────────────────────┤
│ [RADAR CHART]                           │
├──────────────┬──────────────────────────┤
│ Category     │ Score                    │
├──────────────┼──────────────────────────┤
│ Difficulty   │ ████████████████░░ 17/20 │
│ Strategy     │ █████████████████░ 18/20 │
│ Hazard       │ ████████████████░░ 16/20 │
│ Physical     │ ███████████████░░░ 15/20 │
│ Design       │ ██████████████████ 19/20 │
├──────────────┼──────────────────────────┤
│ TOTAL SCORE  │ ████████████████░░ 85/100│
└──────────────┴──────────────────────────┘
```

### 9.3 Export Requirements

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-EXP-01 | 단일 코스 PDF 리포트 내보내기 | Medium |
| FR-EXP-02 | 전체 코스 목록 CSV 내보내기 | High |
| FR-EXP-03 | 선택 코스 비교 Excel 내보내기 | Medium |
| FR-EXP-04 | 내보내기 파일명 자동 생성 (코스명_날짜) | Low |

---

## 10. Integration (Optional)

가능한 API 연동 (v2.0 이후 구현 예정)

| API | Purpose | Priority |
|-----|---------|----------|
| USGA Course Rating Data | 공식 코스 레이팅·슬로프 자동 조회 | Low (v2.0) |
| GolfNow API | 코스 기본 정보 자동 채우기 | Low (v2.0) |
| Google Maps API | 코스 위치 지도 표시 | Low (v2.0) |
| Google Places API | 코스 사진·리뷰 연동 | Low (v2.0) |

---

## 11. Platform Requirements

### 11.1 Supported Platforms

| Platform | Priority | Tech Stack |
|----------|----------|------------|
| **Web Application** | P1 (MVP) | Next.js + Tailwind CSS |
| **iOS Mobile App** | P2 | React Native (Expo) |
| **Android Mobile App** | P2 | React Native (Expo) |
| **Spreadsheet Integration** | P3 | Google Sheets Add-on / Excel |

### 11.2 Web Browser Support

| Browser | Minimum Version |
|---------|----------------|
| Chrome | 100+ |
| Firefox | 100+ |
| Safari | 15+ |
| Edge | 100+ |
| Mobile Safari | iOS 15+ |
| Chrome for Android | Android 10+ |

### 11.3 Responsive Breakpoints

| Breakpoint | Width | Layout |
|-----------|-------|--------|
| Mobile S | 320px | 1-column, stacked |
| Mobile L | 375px~428px | 1-column |
| Tablet | 768px | 2-column |
| Desktop | 1024px~1440px | 3-column |
| Wide | 1440px+ | 4-column (ranking board) |

---

## 12. UI Requirements

### 12.1 Dashboard

대시보드는 사용자의 활동 요약과 랭킹 현황을 즉시 파악할 수 있도록 구성한다.

| Widget | Content | Priority |
|--------|---------|----------|
| Course Ranking Summary | 상위 5개 코스 카드 + 총점 | High |
| Personal Stats | 평가한 코스 수, 평균 점수, 플레이어 타입 뱃지 | High |
| Radar Chart Overview | 플레이어 전체 강/약점 레이더 | High |
| Recent Evaluations | 최근 평가한 코스 3개 | Medium |
| Quick Add Button | 새 코스 평가 빠른 시작 CTA | High |

### 12.2 Course Detail Page

코스 상세 페이지는 완전한 평가 데이터와 분석 결과를 표시한다.

| Section | Content | Priority |
|---------|---------|----------|
| Course Header | 코스명, 위치, 기본 정보 | High |
| Power Score Card | 총점 + 5개 범주 점수 바 | High |
| Difficulty Stats | Course Rating, Slope Rating, 정규화 점수 | High |
| Hazard Map | 10개 장애물 범주 시각화 (수평 막대 차트) | Medium |
| Score Breakdown | 세부 지표 전체 테이블 | Medium |
| User Reviews | 리뷰 목록 + 작성 폼 | High |
| Compare Button | 다른 코스와 비교 CTA | Medium |

### 12.3 Evaluation Input Flow

```
Step 1: Course Profile     → 기본 정보 입력
Step 2: Difficulty Metrics → Course/Slope Rating, 실효 거리
Step 3: Obstacles          → 10개 장애물 슬라이더 (OBS-01~10)
Step 4: Strategy           → Shot Values + Design Variety (8개)
Step 5: Environment        → 6개 환경 지표
Step 6: Immersion          → 6개 경험 지표
Step 7: Review (optional)  → 자유 리뷰 + 체감 난이도
Step 8: Summary & Submit   → 점수 프리뷰 + 제출
```

---

## 13. Performance Requirements

| Requirement | Target | Measurement |
|------------|--------|-------------|
| Page Load Time | < 2 seconds (LCP) | Lighthouse / Web Vitals |
| Chart Render Time | < 300ms | DevTools Performance |
| API Response Time | < 500ms (p95) | Server monitoring |
| Course Data Capacity | 10,000+ courses | DB load test |
| Concurrent Users | 1,000+ simultaneous | Load test |
| Mobile Performance | Lighthouse Score ≥ 80 | Lighthouse Mobile |
| Offline Support | 최근 평가 데이터 캐시 | Service Worker |

---

## 14. Security Requirements

| Requirement | Description | Priority |
|------------|-------------|----------|
| **User Authentication** | JWT 기반 이메일/소셜 로그인 (OAuth2: Google, Apple) | High |
| **Data Privacy** | 사용자 평가 데이터 본인만 접근 (ACL) | High |
| **Secure Database** | 전송 암호화 (TLS 1.3), 저장 암호화 (AES-256) | High |
| **Input Validation** | 모든 입력값 서버 사이드 유효성 검증 | High |
| **Rate Limiting** | API 요청 제한 (100 req/min per user) | Medium |
| **OWASP Top 10** | XSS, CSRF, SQL Injection 방어 | High |
| **GDPR Compliance** | 개인정보 삭제 요청 처리 | Medium |

---

## 15. Future Features

### 15.1 AI Course Analysis (v2.0+)

| Feature | Description | Tech |
|---------|-------------|------|
| Course Difficulty Prediction | 미입력 항목 AI 예측 채우기 | ML regression |
| Player Performance Prediction | 코스 vs 플레이어 매칭 점수 예측 | Collaborative filtering |
| Shot Strategy Recommendation | 코스 데이터 기반 홀별 전략 제안 | LLM + RAG |
| Auto Course Rating Estimation | 코스 정보만으로 예상 레이팅 추정 | ML regression |

### 15.2 Social Features (v2.0+)

| Feature | Description |
|---------|-------------|
| 코스 평가 공유 | SNS 공유 카드 생성 |
| 플레이어 랭킹 비교 | 친구와 스탯 비교 |
| 코스 추천 알고리즘 | 플레이어 스타일 기반 추천 |

---

## 16. Scoring Reference Example

### Pebble Beach Golf Links (Reference Output)

| Category | Score | Max | Calculation Basis |
|----------|-------|-----|------------------|
| Base Difficulty | 17 | 20 | Course Rating 75.5 / Slope 145 |
| Strategy | 18 | 20 | 다양한 샷 루트, 리스크/리워드 홀 다수 |
| Hazard Threat | 16 | 20 | 워터 해저드·벙커 위협적, OB 제한적 |
| Physical Demand | 15 | 20 | 6,800야드 미만, 고저차 있음 |
| Design & Immersion | 19 | 20 | 세계 최고 수준 경관, 강한 홀 개성 |
| **TOTAL** | **85** | **100** | |

---

## 17. Requirements Traceability Matrix

| Req ID | Description | Category | Priority | Status |
|--------|-------------|----------|----------|--------|
| FR-DB-01~06 | Course Database CRUD | Core | High | Pending |
| FR-OBS-01~04 | Obstacle Assessment | Core | High | Pending |
| FR-STR-01~03 | Strategy Evaluation | Core | High | Pending |
| FR-PA-01~04 | Player Analysis | Analysis | Medium | Pending |
| FR-VIZ-01~11 | Visualization | UI | High/Medium | Pending |
| FR-RNK-01~05 | Ranking & Filter | Core | High/Medium | Pending |
| FR-REV-01~04 | User Reviews | Community | High/Low | Pending |
| FR-EXP-01~04 | Data Export | Utility | High/Medium | Pending |
| NFR-PERF-01 | Response < 2s | Performance | High | Pending |
| NFR-SEC-01~07 | Security Requirements | Security | High/Medium | Pending |
| NFR-SCALE-01 | 10,000+ courses | Scalability | Medium | Pending |

---

## Version History

| Version | Date | Changes | Author |
|---------|------|---------|--------|
| 1.0.0 | 2026-03-16 | Initial full requirements specification | - |
