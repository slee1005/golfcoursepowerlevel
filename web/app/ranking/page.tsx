import { getRankedCourses } from '@/lib/data/courses';
import { CourseCard } from '@/components/ui/CourseCard';

const TABS = [
  { key: 'overall',   label: '🏆 Overall',   sortKey: 'total_score'    },
  { key: 'hardest',   label: '💀 Hardest',   sortKey: 'base_difficulty'},
  { key: 'strategic', label: '🧠 Strategic', sortKey: 'strategy_score' },
  { key: 'design',    label: '🎨 Design',    sortKey: 'immersion_score'},
  { key: 'hazard',    label: '⚠️ Hazard',    sortKey: 'hazard_score'   },
] as const;

type SortKey = 'total_score' | 'base_difficulty' | 'strategy_score' | 'immersion_score' | 'hazard_score';

export default async function RankingPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { tab: rawTab } = await searchParams;
  const tab = (rawTab || 'overall') as string;
  const current = TABS.find(t => t.key === tab) ?? TABS[0];
  const ranked = getRankedCourses().sort((a, b) =>
    b.scores[current.sortKey as SortKey] - a.scores[current.sortKey as SortKey]
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-black text-white">Power Rankings</h1>
        <p className="text-gray-400 mt-1">Golf courses ranked by 100-point scoring system</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 flex-wrap">
        {TABS.map(t => (
          <a
            key={t.key}
            href={`/ranking?tab=${t.key}`}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${
              tab === t.key
                ? 'bg-blue-600 text-white'
                : 'bg-gray-800 text-gray-400 hover:text-white hover:bg-gray-700'
            }`}
          >
            {t.label}
          </a>
        ))}
      </div>

      {/* Stats summary */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 text-center">
          <p className="text-2xl font-black text-white">{ranked.length}</p>
          <p className="text-xs text-gray-500 mt-1">Evaluated Courses</p>
        </div>
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 text-center">
          <p className="text-2xl font-black text-blue-400">{ranked[0]?.scores.total_score.toFixed(1)}</p>
          <p className="text-xs text-gray-500 mt-1">Highest Score</p>
        </div>
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 text-center">
          <p className="text-2xl font-black text-orange-400">
            {(ranked.reduce((s, c) => s + c.scores.total_score, 0) / ranked.length).toFixed(1)}
          </p>
          <p className="text-xs text-gray-500 mt-1">Average Score</p>
        </div>
      </div>

      {/* List */}
      <div className="space-y-3">
        {ranked.map((course, i) => (
          <CourseCard key={course.id} course={course} rank={i + 1} />
        ))}
      </div>
    </div>
  );
}
