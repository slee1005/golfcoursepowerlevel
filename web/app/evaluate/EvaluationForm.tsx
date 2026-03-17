'use client';

import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { ScoreSlider } from '@/components/ui/ScoreSlider';
import { RadarChart } from '@/components/charts/RadarChart';
import { ScoreCard } from '@/components/ui/ScoreCard';
import { calculatePowerScore } from '@/lib/scoring/powerScore';
import { COURSES } from '@/lib/data/courses';
import type {
  ObstacleScores, StrategyMetrics, EnvironmentalFactors,
  ExperienceMetrics, PowerScore,
} from '@/types';

// ─── Default values ───────────────────────────────────────────────
const defaultObstacles = (): ObstacleScores => ({
  bunker: 5, water_hazard: 5, trees: 5, rough: 5, ob: 5,
  terrain: 5, forced_carry: 5, wind: 5, green_complexity: 5, fairway_narrowness: 5,
});
const defaultStrategy = (): StrategyMetrics => ({
  shot_values: 5, risk_reward: 5, shot_variety: 5, routing_strategy: 5,
});
const defaultEnvironment = (): EnvironmentalFactors => ({
  elevation: 5, wind_exposure: 5, fairway_roll: 5, rough_density: 5, green_firmness: 5, green_speed: 5,
});
const defaultExperience = (): ExperienceMetrics => ({
  aesthetics: 5, memorability: 5, character: 5, ambience: 5, scenic_value: 5, walkability: 5,
});

const STEPS = [
  'Course',
  'Difficulty',
  'Obstacles',
  'Strategy',
  'Environment',
  'Immersion',
  'Review',
  'Preview',
];

export function EvaluationForm() {
  const searchParams = useSearchParams();
  const preselected = searchParams.get('course_id') ?? '';

  const [step, setStep] = useState(0);
  const [courseId, setCourseId] = useState(preselected);
  const [obstacles, setObstacles] = useState<ObstacleScores>(defaultObstacles());
  const [strategy, setStrategy] = useState<StrategyMetrics>(defaultStrategy());
  const [environment, setEnvironment] = useState<EnvironmentalFactors>(defaultEnvironment());
  const [experience, setExperience] = useState<ExperienceMetrics>(defaultExperience());
  const [reviewText, setReviewText] = useState('');
  const [difficulty, setDifficulty] = useState<'Easy' | 'Fair' | 'Hard' | 'Tour'>('Fair');
  const [submitted, setSubmitted] = useState(false);

  const course = COURSES.find(c => c.id === courseId);

  const liveScore: PowerScore | null = course
    ? calculatePowerScore(course.course_rating, course.slope_rating, obstacles, strategy, environment, experience)
    : null;

  function setObs(key: keyof ObstacleScores, v: number) {
    setObstacles(prev => ({ ...prev, [key]: v }));
  }
  function setStr(key: keyof StrategyMetrics, v: number) {
    setStrategy(prev => ({ ...prev, [key]: v }));
  }
  function setEnv(key: keyof EnvironmentalFactors, v: number) {
    setEnvironment(prev => ({ ...prev, [key]: v }));
  }
  function setExp(key: keyof ExperienceMetrics, v: number) {
    setExperience(prev => ({ ...prev, [key]: v }));
  }

  if (submitted && liveScore) {
    return (
      <div className="max-w-lg mx-auto space-y-6 text-center py-10">
        <div className="text-6xl">🏆</div>
        <h1 className="text-3xl font-black text-white">Evaluation Submitted!</h1>
        <p className="text-gray-400">{course?.name} has been scored.</p>
        <div className="text-5xl font-black text-blue-400">{liveScore.total_score.toFixed(1)}<span className="text-xl text-gray-500">/100</span></div>
        <RadarChart scores={liveScore} size={280} />
        <ScoreCard scores={liveScore} />
        <div className="flex gap-3 justify-center">
          <a href={`/courses/${courseId}`} className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-xl text-sm transition-colors">
            View Course →
          </a>
          <a href="/ranking" className="px-5 py-2.5 bg-gray-800 hover:bg-gray-700 text-white font-semibold rounded-xl text-sm transition-colors">
            See Rankings
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-black text-white">Evaluate a Course</h1>
        <p className="text-gray-400 mt-1">Rate a golf course across 5 categories</p>
      </div>

      {/* Step indicator */}
      <div className="flex items-center gap-1">
        {STEPS.map((s, i) => (
          <div key={s} className="flex items-center gap-1 flex-1">
            <button
              onClick={() => i < step && setStep(i)}
              className={`flex-1 h-1.5 rounded-full transition-all ${
                i < step ? 'bg-blue-500 cursor-pointer' :
                i === step ? 'bg-blue-500' : 'bg-gray-800'
              }`}
            />
          </div>
        ))}
      </div>
      <p className="text-xs text-gray-500">Step {step + 1} of {STEPS.length}: <span className="text-white font-semibold">{STEPS[step]}</span></p>

      {/* Live score preview bar (steps 3+) */}
      {step >= 2 && liveScore && (
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-3 flex items-center justify-between">
          <span className="text-sm text-gray-400">Live Score</span>
          <span className="text-xl font-black text-blue-400">{liveScore.total_score.toFixed(1)}<span className="text-sm text-gray-500">/100</span></span>
        </div>
      )}

      {/* ─── Steps ─── */}
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 space-y-5">

        {/* Step 0: Course Selection */}
        {step === 0 && (
          <div className="space-y-4">
            <h2 className="font-bold text-white text-lg">Select a Course</h2>
            <div className="grid gap-2 max-h-80 overflow-y-auto pr-1">
              {COURSES.map(c => (
                <button
                  key={c.id}
                  onClick={() => setCourseId(c.id)}
                  className={`text-left p-3 rounded-xl border transition-all ${
                    courseId === c.id
                      ? 'border-blue-500 bg-blue-600/10'
                      : 'border-gray-700 hover:border-gray-500'
                  }`}
                >
                  <p className="font-semibold text-white">{c.name}</p>
                  <p className="text-xs text-gray-400">{c.city}, {c.country} · CR {c.course_rating} · SR {c.slope_rating}</p>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 1: Difficulty (read-only from course) */}
        {step === 1 && course && (
          <div className="space-y-4">
            <h2 className="font-bold text-white text-lg">Official Difficulty Metrics</h2>
            <p className="text-sm text-gray-400">These values come from official USGA ratings for <span className="text-white">{course.name}</span>.</p>
            <div className="grid grid-cols-2 gap-4">
              {[
                { label: 'Course Rating', value: course.course_rating, note: 'USGA baseline (scratch)' },
                { label: 'Slope Rating',  value: course.slope_rating,  note: '55–155, std=113' },
                { label: 'Par',           value: course.par,            note: '' },
                { label: 'Yardage',       value: course.yardage.toLocaleString(), note: 'Total yards' },
              ].map(f => (
                <div key={f.label} className="bg-gray-800 rounded-xl p-4">
                  <p className="text-xs text-gray-500">{f.label}</p>
                  <p className="text-2xl font-black text-white">{f.value}</p>
                  {f.note && <p className="text-xs text-gray-600 mt-0.5">{f.note}</p>}
                </div>
              ))}
            </div>
            {liveScore && (
              <div className="bg-gray-800 rounded-xl p-4">
                <p className="text-xs text-gray-500 mb-1">Base Difficulty Score (auto-calculated)</p>
                <p className="text-3xl font-black text-orange-400">{liveScore.base_difficulty.toFixed(1)}<span className="text-sm text-gray-500">/20</span></p>
              </div>
            )}
          </div>
        )}

        {/* Step 2: Obstacles */}
        {step === 2 && (
          <div className="space-y-5">
            <h2 className="font-bold text-white text-lg">Obstacle Assessment</h2>
            <p className="text-sm text-gray-400">Rate each obstacle type 0 (none) to 10 (extreme).</p>
            {([
              ['bunker',             'Bunkers',            'Number & difficulty of bunkers'],
              ['water_hazard',       'Water Hazards',      'Ponds, streams, ocean'],
              ['trees',              'Trees',              'Trees affecting strategy'],
              ['rough',              'Rough Difficulty',   'Thickness, depth of rough'],
              ['ob',                 'Out of Bounds',      'Frequency of OB threat'],
              ['terrain',            'Terrain',            'Hills, uneven lies'],
              ['forced_carry',       'Forced Carries',     'Must-carry hazards'],
              ['wind',               'Wind Exposure',      'Open exposure to wind'],
              ['green_complexity',   'Green Complexity',   'Undulation, slope, speed'],
              ['fairway_narrowness', 'Fairway Narrowness', 'Width of safe landing zones'],
            ] as [keyof ObstacleScores, string, string][]).map(([k, label, desc]) => (
              <ScoreSlider key={k} label={label} description={desc} value={obstacles[k]} onChange={v => setObs(k, v)} />
            ))}
          </div>
        )}

        {/* Step 3: Strategy */}
        {step === 3 && (
          <div className="space-y-5">
            <h2 className="font-bold text-white text-lg">Strategy & Level Design</h2>
            {([
              ['shot_values',       'Shot Values',         'Variety of shots required'],
              ['risk_reward',       'Risk / Reward',       'Quality of risk/reward holes'],
              ['shot_variety',      'Shot Variety',        'Multiple club / shot shapes needed'],
              ['routing_strategy',  'Routing Strategy',    'Interconnected hole design quality'],
            ] as [keyof StrategyMetrics, string, string][]).map(([k, label, desc]) => (
              <ScoreSlider key={k} label={label} description={desc} value={strategy[k]} onChange={v => setStr(k, v)} />
            ))}
          </div>
        )}

        {/* Step 4: Environment */}
        {step === 4 && (
          <div className="space-y-5">
            <h2 className="font-bold text-white text-lg">Environmental Factors</h2>
            {([
              ['elevation',      'Elevation Changes', 'Uphill/downhill difficulty'],
              ['wind_exposure',  'Wind Exposure',     'How much wind affects play'],
              ['fairway_roll',   'Fairway Roll',      'Ball roll on fairways'],
              ['rough_density',  'Rough Density',     'How thick/penalising the rough'],
              ['green_firmness', 'Green Firmness',    'How firm and fast greens play'],
              ['green_speed',    'Green Speed',       'Stimpmeter-equivalent pace'],
            ] as [keyof EnvironmentalFactors, string, string][]).map(([k, label, desc]) => (
              <ScoreSlider key={k} label={label} description={desc} value={environment[k]} onChange={v => setEnv(k, v)} />
            ))}
          </div>
        )}

        {/* Step 5: Experience */}
        {step === 5 && (
          <div className="space-y-5">
            <h2 className="font-bold text-white text-lg">Immersion & Experience</h2>
            {([
              ['aesthetics',   'Aesthetic Beauty',   'Scenery, landscape quality'],
              ['memorability', 'Memorability',       'How memorable each hole is'],
              ['character',    'Course Character',   'Unique identity & history'],
              ['ambience',     'Ambience',           'Overall atmosphere'],
              ['scenic_value', 'Scenic Value',       'Views & visual highlights'],
              ['walkability',  'Walkability',        'Enjoyable to walk 18 holes'],
            ] as [keyof ExperienceMetrics, string, string][]).map(([k, label, desc]) => (
              <ScoreSlider key={k} label={label} description={desc} value={experience[k]} onChange={v => setExp(k, v)} />
            ))}
          </div>
        )}

        {/* Step 6: Review */}
        {step === 6 && (
          <div className="space-y-5">
            <h2 className="font-bold text-white text-lg">Your Review <span className="text-gray-500 font-normal text-sm">(optional)</span></h2>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Difficulty Rating</label>
              <div className="flex gap-2">
                {(['Easy', 'Fair', 'Hard', 'Tour'] as const).map(d => (
                  <button
                    key={d}
                    onClick={() => setDifficulty(d)}
                    className={`flex-1 py-2 rounded-xl text-sm font-semibold border transition-all ${
                      difficulty === d ? 'bg-blue-600 border-blue-500 text-white' : 'bg-gray-800 border-gray-700 text-gray-400 hover:text-white'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Review</label>
              <textarea
                value={reviewText}
                onChange={e => setReviewText(e.target.value)}
                placeholder="Share your experience playing this course..."
                rows={4}
                maxLength={2000}
                className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-600 resize-none focus:outline-none focus:border-blue-500 text-sm"
              />
              <p className="text-xs text-gray-600 text-right mt-1">{reviewText.length}/2000</p>
            </div>
          </div>
        )}

        {/* Step 7: Preview */}
        {step === 7 && liveScore && (
          <div className="space-y-5">
            <h2 className="font-bold text-white text-lg">Preview & Submit</h2>
            <p className="text-sm text-gray-400">{course?.name}</p>
            <RadarChart scores={liveScore} size={260} />
            <ScoreCard scores={liveScore} />
          </div>
        )}
      </div>

      {/* Navigation */}
      <div className="flex justify-between">
        <button
          onClick={() => setStep(s => Math.max(0, s - 1))}
          disabled={step === 0}
          className="px-5 py-2.5 bg-gray-800 hover:bg-gray-700 disabled:opacity-30 text-white font-semibold rounded-xl text-sm transition-colors"
        >
          ← Back
        </button>

        {step < STEPS.length - 1 ? (
          <button
            onClick={() => setStep(s => s + 1)}
            disabled={step === 0 && !courseId}
            className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-30 text-white font-semibold rounded-xl text-sm transition-colors"
          >
            Next →
          </button>
        ) : (
          <button
            onClick={() => setSubmitted(true)}
            className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-sm transition-colors"
          >
            ✓ Submit Evaluation
          </button>
        )}
      </div>
    </div>
  );
}
