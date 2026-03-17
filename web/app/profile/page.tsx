import { getRankedCourses, EVALUATIONS } from '@/lib/data/courses';
import { RadarChart } from '@/components/charts/RadarChart';
import { ScoreBar } from '@/components/ui/ScoreBar';
import { CATEGORY_COLORS } from '@/lib/scoring/powerScore';
import type { PowerScore } from '@/types';
import Link from 'next/link';

function avgScores(scores: PowerScore[]): PowerScore {
  const n = scores.length;
  return {
    base_difficulty: scores.reduce((s, x) => s + x.base_difficulty, 0) / n,
    strategy_score:  scores.reduce((s, x) => s + x.strategy_score,  0) / n,
    hazard_score:    scores.reduce((s, x) => s + x.hazard_score,    0) / n,
    physical_score:  scores.reduce((s, x) => s + x.physical_score,  0) / n,
    immersion_score: scores.reduce((s, x) => s + x.immersion_score, 0) / n,
    total_score:     scores.reduce((s, x) => s + x.total_score,     0) / n,
  };
}

export default function ProfilePage() {
  const ranked = getRankedCourses();
  const allScores = EVALUATIONS.map(e => e.scores);
  const avg = avgScores(allScores);

  const CATEGORIES = [
    { key: 'base_difficulty' as keyof PowerScore, label: 'Difficulty' },
    { key: 'strategy_score'  as keyof PowerScore, label: 'Strategy'   },
    { key: 'hazard_score'    as keyof PowerScore, label: 'Hazard'     },
    { key: 'physical_score'  as keyof PowerScore, label: 'Physical'   },
    { key: 'immersion_score' as keyof PowerScore, label: 'Immersion'  },
  ];

  const sorted = [...CATEGORIES].sort(
    (a, b) => (avg[b.key] as number) - (avg[a.key] as number)
  );
  const strength = sorted[0];
  const weakness = sorted[sorted.length - 1];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-black text-white">Player Profile</h1>
        <p className="text-gray-400 mt-1">Based on {EVALUATIONS.length} course evaluations</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 text-center">
          <p className="text-2xl font-black text-white">{EVALUATIONS.length}</p>
          <p className="text-xs text-gray-500 mt-1">Courses Rated</p>
        </div>
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 text-center">
          <p className="text-2xl font-black text-blue-400">{avg.total_score.toFixed(1)}</p>
          <p className="text-xs text-gray-500 mt-1">Avg Score Given</p>
        </div>
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 text-center">
          <p className="text-2xl font-black text-orange-400">8.0</p>
          <p className="text-xs text-gray-500 mt-1">Handicap</p>
        </div>
      </div>

      {/* Radar */}
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
        <h2 className="font-bold text-white mb-2">Average Scores Given</h2>
        <RadarChart scores={avg} size={280} />
      </div>

      {/* Strength / Weakness */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-emerald-600/10 border border-emerald-600/20 rounded-2xl p-5">
          <p className="text-xs text-emerald-400 font-semibold uppercase tracking-wider mb-1">Strength Category</p>
          <p className="text-xl font-black text-white">{strength.label}</p>
          <p className="text-sm text-gray-400 mt-1">You tend to rate <span className="text-emerald-400">{strength.label.toLowerCase()}</span> aspects highly</p>
        </div>
        <div className="bg-red-600/10 border border-red-600/20 rounded-2xl p-5">
          <p className="text-xs text-red-400 font-semibold uppercase tracking-wider mb-1">Focus Area</p>
          <p className="text-xl font-black text-white">{weakness.label}</p>
          <p className="text-sm text-gray-400 mt-1">Courses with high <span className="text-red-400">{weakness.label.toLowerCase()}</span> challenge you most</p>
        </div>
      </div>

      {/* Category breakdown */}
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5 space-y-4">
        <h2 className="font-bold text-white">Category Breakdown</h2>
        {CATEGORIES.map(({ key, label }) => (
          <div key={key}>
            <div className="flex justify-between mb-1">
              <span className="text-sm text-gray-400">{label}</span>
            </div>
            <ScoreBar
              score={avg[key] as number}
              max={20}
              color={CATEGORY_COLORS[key as keyof typeof CATEGORY_COLORS]}
            />
          </div>
        ))}
      </div>

      {/* Recent evaluations */}
      <div className="space-y-3">
        <h2 className="font-bold text-white">Evaluated Courses</h2>
        {ranked.map((course, i) => (
          <Link key={course.id} href={`/courses/${course.id}`}>
            <div className="bg-gray-900 border border-gray-800 hover:border-gray-600 rounded-xl p-4 flex items-center justify-between transition-all hover:bg-gray-800/80">
              <div>
                <p className="font-semibold text-white">{course.name}</p>
                <p className="text-xs text-gray-500">{course.city}, {course.country}</p>
              </div>
              <div className="text-right">
                <p className="font-black text-blue-400">{course.scores.total_score.toFixed(1)}</p>
                <p className="text-xs text-gray-500">Rank #{i + 1}</p>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
