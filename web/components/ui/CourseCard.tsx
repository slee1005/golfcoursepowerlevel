import Link from 'next/link';
import type { RankedCourse } from '@/types';
import { ScoreBar } from './ScoreBar';
import { totalScoreGrade, CATEGORY_COLORS } from '@/lib/scoring/powerScore';

interface CourseCardProps {
  course: RankedCourse;
  rank: number;
}

export function CourseCard({ course, rank }: CourseCardProps) {
  const grade = totalScoreGrade(course.scores.total_score);
  const gradeColor =
    grade === 'S' ? 'text-yellow-400 bg-yellow-400/10' :
    grade === 'A' ? 'text-emerald-400 bg-emerald-400/10' :
    grade === 'B' ? 'text-blue-400 bg-blue-400/10' : 'text-gray-400 bg-gray-800';

  return (
    <Link href={`/courses/${course.id}`}>
      <div className="bg-gray-900 border border-gray-800 hover:border-gray-600 rounded-2xl p-5 transition-all hover:bg-gray-800/80 cursor-pointer group">
        <div className="flex items-start gap-4">
          {/* Rank */}
          <div className="text-2xl font-black text-gray-600 w-8 text-center shrink-0 group-hover:text-gray-400 transition-colors">
            #{rank}
          </div>

          {/* Main info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-bold text-white text-lg leading-tight truncate">{course.name}</h3>
                <p className="text-sm text-gray-400">{course.city}, {course.country}</p>
                <p className="text-xs text-gray-600 mt-0.5">
                  CR {course.course_rating} · SR {course.slope_rating} · Par {course.par}
                </p>
              </div>
              <div className={`rounded-lg px-2.5 py-1 text-sm font-black shrink-0 ${gradeColor}`}>
                {course.scores.total_score.toFixed(1)}
              </div>
            </div>

            {/* Mini bars */}
            <div className="mt-3 grid grid-cols-5 gap-1">
              {(['base_difficulty','strategy_score','hazard_score','physical_score','immersion_score'] as const).map(key => (
                <div key={key}>
                  <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden">
                    <div
                      className="h-1.5 rounded-full"
                      style={{
                        width: `${(course.scores[key] / 20) * 100}%`,
                        backgroundColor: CATEGORY_COLORS[key],
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
