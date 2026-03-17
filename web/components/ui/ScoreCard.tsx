import type { PowerScore } from '@/types';
import { ScoreBar } from './ScoreBar';
import { totalScoreGrade, CATEGORY_COLORS } from '@/lib/scoring/powerScore';

interface ScoreCardProps {
  scores: PowerScore;
}

const CATEGORIES = [
  { key: 'base_difficulty' as keyof PowerScore, label: 'Difficulty' },
  { key: 'strategy_score' as keyof PowerScore,  label: 'Strategy'   },
  { key: 'hazard_score'   as keyof PowerScore,  label: 'Hazard'     },
  { key: 'physical_score' as keyof PowerScore,  label: 'Physical'   },
  { key: 'immersion_score'as keyof PowerScore,  label: 'Immersion'  },
];

export function ScoreCard({ scores }: ScoreCardProps) {
  const grade = totalScoreGrade(scores.total_score);
  const gradeColor =
    grade === 'S' ? 'text-yellow-400' :
    grade === 'A' ? 'text-emerald-400' :
    grade === 'B' ? 'text-blue-400' : 'text-gray-400';

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5 space-y-4">
      {/* Total */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs text-gray-400 uppercase tracking-wider">Power Score</p>
          <p className="text-4xl font-black text-white">
            {scores.total_score.toFixed(1)}
            <span className="text-lg text-gray-500">/100</span>
          </p>
        </div>
        <div className={`text-6xl font-black ${gradeColor}`}>{grade}</div>
      </div>

      {/* Category bars */}
      <div className="space-y-3">
        {CATEGORIES.map(({ key, label }) => (
          <div key={key}>
            <div className="flex justify-between mb-1">
              <span className="text-xs text-gray-400">{label}</span>
            </div>
            <ScoreBar
              score={scores[key] as number}
              max={20}
              color={CATEGORY_COLORS[key as keyof typeof CATEGORY_COLORS]}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
