# GF Ranking App - Golf Course Power Ranking System Planning Document

> **Summary**: 골프 코스를 게임식 스탯 기반으로 평가하고 개인화된 파워 랭킹을 생성하는 웹 애플리케이션
>
> **Project**: GFRankingApps
> **Version**: 0.1.0
> **Author**: -
> **Date**: 2026-03-16
> **Status**: Draft

---

## 1. Overview

### 1.1 Purpose

골프 플레이어가 라운드를 마친 코스를 게임의 '보스 레벨'처럼 다차원적으로 수치화·평가하고,
자신의 플레이 스타일과 강점/약점에 맞는 개인화된 코스 파워 랭킹 보드를 만들 수 있도록 돕는다.

### 1.2 Background

기존 골프 앱 대부분이 스코어카드 기록에 집중하는 반면, 이 앱은 USGA 공식 난이도 데이터(코스 레이팅·슬로프 레이팅)와
전략성, 환경적 제약, 몰입도 등 4개 대범주·8개 세부 지표로 구성된 '육각형 스탯'을 통해 코스를 RPG 캐릭터 스탯처럼
시각화하고, 플레이어별 맞춤 난이도 인사이트를 제공한다.

### 1.3 Related Documents

- **Requirements Spec (SRS)**: `docs/01-plan/requirements.md` ← 상세 요구사항 전체
- USGA Course Rating System: https://www.usga.org/handicapping/roh/course-rating-system.html
- USGA Slope Rating 정의 및 기준표

---

## 2. Scope

### 2.1 In Scope

- [ ] 골프 코스 등록 및 기본 정보 관리 (코스명, 위치, 홀 수)
- [ ] 4개 대범주 / 8개 세부 지표 기반 코스 평가 입력 UI
- [ ] 100점 만점 종합 점수(파워 랭킹 스코어) 자동 산출
- [ ] 육각형 스탯 레이더 차트 시각화
- [ ] 코스별 파워 랭킹 보드 (정렬·필터 지원)
- [ ] 플레이어 개인 플레이 스타일 분석 (강점/약점 범주 도출)
- [ ] 평가 이력 저장 및 재평가 기능

### 2.2 Out of Scope

- 실시간 날씨·바람 데이터 자동 연동
- GPS 기반 코스 지도 렌더링
- 멀티플레이어 소셜 기능 (팔로우, 피드)
- 공식 핸디캡 계산 및 제출 기능
- 커머스(예약, 그린피 비교) 기능

---

## 3. Requirements

### 3.1 Functional Requirements

#### 3.1.1 평가 지표 체계 (4대 범주 / 8개 세부 지표)

| 대범주 | 세부 지표 | 가중치 | 배점 |
|--------|-----------|--------|------|
| **1. 공식 난이도 스탯** (Base Difficulty & Obstacles) | 코스 레이팅 (Course Rating) | 10점 | 20점 |
| | 슬로프 레이팅 (Slope Rating) + 해저드 위협도 | 10점 | |
| **2. 전략 및 레벨 디자인** (Level Design & Strategy) | 샷 밸류 및 선택지 (Shot Values & Options) | 10점 | 20점 |
| | 설계 다양성 (Design/Layout Variety) | 10점 | |
| **3. 물리적·환경적 제약** (Physical & Environmental Factors) | 실효 플레이 길이 (Effective Playing Length) | 10점 | 20점 |
| | 코스 관리 상태 (Conditioning) | 10점 | |
| **4. 게임 몰입도** (Immersion & Experience) | 심미성·기억에 남는 정도 (Aesthetics & Memorability) | 10점 | 20점 |
| | 캐릭터와 분위기 (Character/Ambience) | 10점 | |

#### 3.1.2 기능 요구사항 목록

| ID | 요구사항 | 우선순위 | 상태 |
|----|----------|----------|------|
| FR-01 | 골프 코스 CRUD (이름, 위치, 홀 수, 파 총계) | High | Pending |
| FR-02 | 8개 세부 지표별 0~10점 슬라이더 입력 | High | Pending |
| FR-03 | 공식 데이터 입력: 코스 레이팅(소수점 1자리), 슬로프 레이팅(55~155) | High | Pending |
| FR-04 | 가중치 기반 100점 종합 점수 자동 산출 | High | Pending |
| FR-05 | 육각형(레이더) 차트로 8개 지표 시각화 | High | Pending |
| FR-06 | 파워 랭킹 보드: 종합 점수 내림차순 정렬 | High | Pending |
| FR-07 | 랭킹 보드 필터: 대범주별 점수, 지역, 등록일 | Medium | Pending |
| FR-08 | 플레이어 스타일 분석: 강점/약점 대범주 자동 도출 | Medium | Pending |
| FR-09 | 동일 코스 재평가 및 평가 이력 비교 | Medium | Pending |
| FR-10 | 코스 평가 노트(텍스트) 및 태그 추가 | Low | Pending |
| FR-11 | 평가 내보내기 (CSV / PDF 요약) | Low | Pending |

### 3.2 Non-Functional Requirements

| 카테고리 | 기준 | 측정 방법 |
|----------|------|-----------|
| Performance | 페이지 최초 로드 < 2초 (LCP), 차트 렌더링 < 300ms | Lighthouse / DevTools |
| Usability | 모바일 반응형 (375px~1440px) | 브라우저 크로스테스트 |
| Accessibility | WCAG 2.1 AA 준수 | axe-core 자동 검사 |
| Data Integrity | 점수 범위(0~10) 유효성 검증, 슬로프 레이팅(55~155) 범위 강제 | 폼 유효성 검사 |
| Scalability | 코스 1,000개, 평가 데이터 10,000건 이상 대응 | 페이지네이션 + 인덱스 |

---

## 4. Success Criteria

### 4.1 Definition of Done

- [ ] FR-01 ~ FR-06 (High 우선순위) 전체 구현 완료
- [ ] 육각형 레이더 차트 정상 렌더링 확인
- [ ] 100점 산출 로직 단위 테스트 통과
- [ ] 모바일/데스크탑 반응형 UI 검증
- [ ] PDCA Gap Analysis Match Rate ≥ 90%

### 4.2 Quality Criteria

- [ ] 테스트 커버리지 80% 이상 (점수 산출 로직)
- [ ] Lighthouse Performance 점수 ≥ 85
- [ ] 빌드 에러 0건, Lint 에러 0건

---

## 5. Risks and Mitigation

| 리스크 | 영향도 | 발생 가능성 | 대응 방안 |
|--------|--------|-------------|-----------|
| 공식 코스 레이팅·슬로프 데이터 미수집 | High | Medium | 사용자가 직접 입력하도록 설계; 추후 외부 API 연동 고려 |
| 평가 주관성으로 인한 데이터 신뢰도 저하 | Medium | High | 각 지표에 명확한 0~10 기준 가이드 텍스트 제공 |
| 레이더 차트 라이브러리 모바일 렌더링 이슈 | Medium | Low | Chart.js / Recharts 중 모바일 호환성 사전 검증 |
| 데이터 누적 시 랭킹 보드 성능 저하 | Low | Low | 가상 스크롤 또는 페이지네이션 적용 |

---

## 6. Architecture Considerations

### 6.1 Project Level Selection

| Level | Characteristics | Recommended For | Selected |
|-------|-----------------|-----------------|:--------:|
| **Starter** | Simple structure (`components/`, `lib/`, `types/`) | Static sites, portfolios | ☐ |
| **Dynamic** | Feature-based modules, services layer | Web apps with backend, SaaS MVPs | ☑ |
| **Enterprise** | Strict layer separation, DI, microservices | High-traffic systems | ☐ |

> **선택: Dynamic** — 사용자 인증, 데이터 저장, API 연동이 필요한 풀스택 웹앱

### 6.2 Key Architectural Decisions

| 결정 항목 | 옵션 | 선택 | 이유 |
|-----------|------|------|------|
| Framework | Next.js / React / Vue | **Next.js (App Router)** | SSR/SSG 지원, 파일 기반 라우팅 |
| State Management | Context / Zustand / Redux | **Zustand** | 경량, 간단한 전역 상태(평가 세션) |
| API Client | fetch / axios / react-query | **react-query + fetch** | 서버 상태 캐싱, 랭킹 데이터 동기화 |
| Form Handling | react-hook-form / formik | **react-hook-form** | 슬라이더 멀티 폼 성능 최적화 |
| Styling | Tailwind / CSS Modules | **Tailwind CSS** | 빠른 반응형 UI 구성 |
| Chart | Chart.js / Recharts / D3 | **Recharts** | React 친화적, 레이더 차트 지원 |
| Backend/DB | Supabase / Firebase / bkend.ai | **bkend.ai (BaaS)** | 인증 + DB + API 통합 |

### 6.3 Clean Architecture Approach

```
Selected Level: Dynamic

src/
├── app/                        # Next.js App Router pages
│   ├── (auth)/                 # 인증 레이아웃 그룹
│   ├── courses/                # 코스 목록·상세·등록
│   ├── ranking/                # 파워 랭킹 보드
│   └── profile/                # 플레이어 스타일 분석
├── features/
│   ├── course/                 # 코스 CRUD 도메인
│   ├── evaluation/             # 평가 입력 & 점수 산출
│   └── ranking/                # 랭킹 보드 & 필터
├── components/
│   ├── ui/                     # 공통 UI (버튼, 슬라이더, 카드)
│   └── charts/                 # 레이더 차트, 점수 바
├── services/                   # bkend.ai API 연동 레이어
├── lib/
│   └── scoring/                # 100점 산출 알고리즘 (순수 함수)
└── types/                      # TypeScript 공통 타입
```

---

## 7. Convention Prerequisites

### 7.1 Existing Project Conventions

- [ ] `CLAUDE.md` coding conventions 섹션
- [ ] `docs/01-plan/conventions.md` (Phase 2 출력물)
- [ ] ESLint 설정 (`.eslintrc.*`)
- [ ] Prettier 설정 (`.prettierrc`)
- [ ] TypeScript 설정 (`tsconfig.json`)

### 7.2 Conventions to Define

| 카테고리 | 현재 상태 | 정의할 내용 | 우선순위 |
|----------|-----------|-------------|:--------:|
| **Naming** | missing | 컴포넌트 PascalCase, 함수 camelCase, 타입 PascalCase | High |
| **Folder structure** | missing | features/ 내 index.ts 배럴 패턴 | High |
| **Score Model** | missing | 점수 타입: `Score = 0~10 integer`, `TotalScore = 0~100` | High |
| **Import order** | missing | external → internal → relative | Medium |
| **Error handling** | missing | API 오류 시 toast + fallback UI | Medium |

### 7.3 Environment Variables Needed

| 변수명 | 용도 | Scope | 생성 필요 |
|--------|------|-------|:---------:|
| `NEXT_PUBLIC_BKEND_API_URL` | bkend.ai API 엔드포인트 | Client | ☑ |
| `NEXT_PUBLIC_BKEND_PROJECT_ID` | 프로젝트 ID | Client | ☑ |
| `BKEND_SECRET_KEY` | 서버 사이드 API 인증 | Server | ☑ |

---

## 8. Scoring Algorithm Specification

> 핵심 비즈니스 로직으로, 구현 전 명확한 스펙 정의가 필요합니다.

### 8.1 점수 산출 공식

```
총점(100점) = 대범주 1점수(20점) + 대범주 2점수(20점) + 대범주 3점수(20점) + 대범주 4점수(20점)

대범주 점수(20점) = (세부지표A(0~10) + 세부지표B(0~10)) / 20 × 20
                  = 세부지표A + 세부지표B
```

### 8.2 대범주 1: 공식 난이도 스탯 (20점)

| 세부 지표 | 입력 | 환산 방식 |
|-----------|------|-----------|
| 코스 레이팅 | 숫자 (e.g., 72.3) | `(courseRating - 67) / (77 - 67) × 10` → 0~10점 클램핑 |
| 슬로프 레이팅 | 숫자 (55~155) | `(slopeRating - 55) / 100 × 10` → 0~10점 |

### 8.3 대범주 2~4: 전략성·환경·몰입도 (각 20점)

각 세부 지표를 사용자가 **0~10 슬라이더**로 직접 입력.

---

## 9. Next Steps

1. [ ] 스키마 정의 `/pdca plan` → `/phase-1-schema`: Course, Evaluation, Player 엔티티 ERD
2. [ ] 코딩 컨벤션 정의 `/phase-2-convention`
3. [ ] UI 목업 `/phase-3-mockup`: 평가 입력 폼, 레이더 차트, 랭킹 보드
4. [ ] 디자인 문서 작성 `gf-ranking-app.design.md`
5. [ ] 팀 리뷰 및 승인 후 구현 시작

---

## Version History

| Version | Date | Changes | Author |
|---------|------|---------|--------|
| 0.1 | 2026-03-16 | Initial draft | - |
