import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getCourseById, getEvaluationByCourseId, getRankedCourses } from '@/lib/data/courses';
import { ScoreCard } from '@/components/ui/ScoreCard';
import { ScoreBar } from '@/components/ui/ScoreBar';
import { RadarChart } from '@/components/charts/RadarChart';
import { CATEGORY_COLORS } from '@/lib/scoring/powerScore';

const OBSTACLE_LABELS: [string, string][] = [
  ['bunker',            'Bunkers'],
  ['water_hazard',      'Water Hazards'],
  ['trees',             'Trees'],
  ['rough',             'Rough Difficulty'],
  ['ob',                'Out of Bounds'],
  ['terrain',           'Terrain'],
  ['forced_carry',      'Forced Carries'],
  ['wind',              'Wind Exposure'],
  ['green_complexity',  'Green Complexity'],
  ['fairway_narrowness','Fairway Narrowness'],
];

export default async function CourseDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const course = getCourseById(id);
  if (!course) notFound();

  const ev = getEvaluationByCourseId(id);
  const ranked = getRankedCourses();
  const rank = ranked.findIndex(r => r.id === course.id) + 1;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <Link href="/courses" className="text-sm text-gray-500 hover:text-gray-300 mb-2 inline-block">← Courses</Link>
          <h1 className="text-3xl font-black text-white">{course.name}</h1>
          <p className="text-gray-400 mt-1">📍 {course.city}, {course.country}</p>
          <div className="flex gap-3 mt-2 text-sm text-gray-500">
            {course.designer && <span>Design: {course.designer}</span>}
            {course.year_built && <span>Est. {course.year_built}</span>}
            <span>Par {course.par}</span>
            <span>{course.yardage.toLocaleString()} yds</span>
            <span>{course.number_of_holes} holes</span>
          </div>
        </div>
        {rank > 0 && (
          <div className="text-right">
            <p className="text-xs text-gray-500">Overall Rank</p>
            <p className="text-4xl font-black text-blue-400">#{rank}</p>
          </div>
        )}
      </div>

      {/* Difficulty badges */}
      <div className="flex gap-3">
        <div className="bg-gray-900 border border-gray-800 rounded-xl px-4 py-3 text-center">
          <p className="text-xs text-gray-500">Course Rating</p>
          <p className="text-2xl font-black text-white">{course.course_rating}</p>
        </div>
        <div className="bg-gray-900 border border-gray-800 rounded-xl px-4 py-3 text-center">
          <p className="text-xs text-gray-500">Slope Rating</p>
          <p className="text-2xl font-black text-orange-400">{course.slope_rating}</p>
        </div>
        <div className="bg-gray-900 border border-gray-800 rounded-xl px-4 py-3 text-center">
          <p className="text-xs text-gray-500">Effective Yds</p>
          <p className="text-2xl font-black text-white">{course.yardage.toLocaleString()}</p>
        </div>
      </div>

      {ev ? (
        <div className="grid md:grid-cols-2 gap-6">
          {/* Radar Chart */}
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
            <h2 className="font-bold text-white mb-2">Stat Radar</h2>
            <RadarChart scores={ev.scores} size={280} />
          </div>

          {/* Score breakdown */}
          <ScoreCard scores={ev.scores} />
        </div>
      ) : (
        <div className="bg-gray-900 border border-gray-700 border-dashed rounded-2xl p-10 text-center space-y-3">
          <p className="text-gray-400">This course has not been evaluated yet.</p>
          <Link href={`/evaluate?course_id=${course.id}`} className="inline-block px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-xl text-sm transition-colors">
            Evaluate Now →
          </Link>
        </div>
      )}

      {/* Obstacle breakdown */}
      {ev && (
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5 space-y-3">
          <h2 className="font-bold text-white">Obstacle Map</h2>
          <div className="grid md:grid-cols-2 gap-3">
            {OBSTACLE_LABELS.map(([key, label]) => (
              <div key={key} className="space-y-1">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-400">{label}</span>
                  <span className="text-sm font-bold text-white">{ev.obstacles[key as keyof typeof ev.obstacles]}/10</span>
                </div>
                <ScoreBar
                  score={ev.obstacles[key as keyof typeof ev.obstacles]}
                  max={10}
                  color={CATEGORY_COLORS.hazard_score}
                  showLabel={false}
                  size="sm"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="flex gap-3">
        <Link href="/compare" className="px-5 py-2.5 bg-gray-800 hover:bg-gray-700 text-white text-sm font-semibold rounded-xl transition-colors">
          Compare with Another
        </Link>
        <Link href={`/evaluate?course_id=${course.id}`} className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold rounded-xl transition-colors">
          {ev ? 'Re-Evaluate' : 'Evaluate This Course'}
        </Link>
      </div>
    </div>
  );
}
