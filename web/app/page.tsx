import Link from 'next/link';
import { getRankedCourses } from '@/lib/data/courses';
import { CourseCard } from '@/components/ui/CourseCard';

export default function HomePage() {
  const ranked = getRankedCourses();
  const top3 = ranked.slice(0, 3);

  return (
    <div className="space-y-10">
      {/* Hero */}
      <section className="text-center space-y-4 py-8">
        <div className="inline-flex items-center gap-2 bg-blue-600/10 border border-blue-600/20 text-blue-400 text-xs font-semibold px-3 py-1 rounded-full uppercase tracking-wider">
          ⛳ Golf Course Intelligence Platform
        </div>
        <h1 className="text-5xl font-black tracking-tight">
          Rate Courses Like{' '}
          <span className="text-blue-400">RPG Stats</span>
        </h1>
        <p className="text-gray-400 text-lg max-w-xl mx-auto">
          100-point Power Ranking System across 5 categories — Difficulty, Strategy, Hazard, Physical, and Immersion.
        </p>
        <div className="flex items-center justify-center gap-3 pt-2">
          <Link href="/evaluate" className="px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-xl transition-colors">
            + Evaluate a Course
          </Link>
          <Link href="/ranking" className="px-6 py-3 bg-gray-800 hover:bg-gray-700 text-white font-semibold rounded-xl transition-colors">
            View Rankings →
          </Link>
        </div>
      </section>

      {/* Top 3 */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-white">🏆 Top Ranked Courses</h2>
          <Link href="/ranking" className="text-sm text-blue-400 hover:text-blue-300">View all →</Link>
        </div>
        <div className="space-y-3">
          {top3.map((course, i) => (
            <CourseCard key={course.id} course={course} rank={i + 1} />
          ))}
        </div>
      </section>

      {/* Score Category Legend */}
      <section className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
        <h2 className="text-lg font-bold text-white mb-4">📊 How Scores Work</h2>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {[
            { label: 'Difficulty', color: '#f97316', desc: 'Course & Slope Rating' },
            { label: 'Strategy',   color: '#3b82f6', desc: 'Shot options, routing' },
            { label: 'Hazard',     color: '#ef4444', desc: 'Bunkers, water, rough' },
            { label: 'Physical',   color: '#a855f7', desc: 'Length, elevation' },
            { label: 'Immersion',  color: '#22c55e', desc: 'Scenery, character' },
          ].map(cat => (
            <div key={cat.label} className="text-center space-y-2">
              <div className="w-10 h-10 rounded-xl mx-auto flex items-center justify-center" style={{ backgroundColor: cat.color + '20', border: '1px solid ' + cat.color + '40' }}>
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: cat.color }} />
              </div>
              <p className="font-semibold text-sm text-white">{cat.label}</p>
              <p className="text-xs text-gray-500">{cat.desc}</p>
            </div>
          ))}
        </div>
        <p className="text-xs text-gray-600 text-center mt-4">Each category: 0–20 pts → Total: 0–100 pts</p>
      </section>
    </div>
  );
}
