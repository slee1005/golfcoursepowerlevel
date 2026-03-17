import Link from 'next/link';
import { COURSES } from '@/lib/data/courses';
import { getEvaluationByCourseId } from '@/lib/data/courses';

export default function CoursesPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black text-white">Courses</h1>
          <p className="text-gray-400 mt-1">{COURSES.length} courses in the database</p>
        </div>
        <Link href="/evaluate" className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold rounded-xl transition-colors">
          + Evaluate
        </Link>
      </div>

      <div className="grid gap-3">
        {COURSES.map(course => {
          const eval_ = getEvaluationByCourseId(course.id);
          return (
            <Link key={course.id} href={`/courses/${course.id}`}>
              <div className="bg-gray-900 border border-gray-800 hover:border-gray-600 rounded-xl p-4 transition-all hover:bg-gray-800/80 flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-white">{course.name}</h3>
                  <p className="text-sm text-gray-400">{course.city}, {course.country} · Par {course.par} · {course.yardage} yds</p>
                  <p className="text-xs text-gray-600 mt-0.5">CR {course.course_rating} · SR {course.slope_rating}</p>
                </div>
                <div className="text-right">
                  {eval_ ? (
                    <div className="text-right">
                      <p className="text-lg font-black text-blue-400">{eval_.scores.total_score.toFixed(1)}</p>
                      <p className="text-xs text-gray-500">Power Score</p>
                    </div>
                  ) : (
                    <span className="text-xs text-gray-600 bg-gray-800 px-2 py-1 rounded-lg">Not Evaluated</span>
                  )}
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
