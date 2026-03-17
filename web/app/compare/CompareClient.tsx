'use client';

import { useState } from 'react';
import { COURSES, getEvaluationByCourseId } from '@/lib/data/courses';
import { RadarChart } from '@/components/charts/RadarChart';
import { ScoreBar } from '@/components/ui/ScoreBar';
import { CATEGORY_COLORS } from '@/lib/scoring/powerScore';
import type { PowerScore } from '@/types';

const CATEGORIES: { key: keyof Omit<PowerScore, 'total_score'>; label: string }[] = [
  { key: 'base_difficulty', label: 'Difficulty' },
  { key: 'strategy_score',  label: 'Strategy'   },
  { key: 'hazard_score',    label: 'Hazard'      },
  { key: 'physical_score',  label: 'Physical'    },
  { key: 'immersion_score', label: 'Immersion'   },
];

const evaluatedCourses = COURSES.filter(c => getEvaluationByCourseId(c.id));

export function CompareClient() {
  const [leftId, setLeftId]  = useState(evaluatedCourses[0]?.id ?? '');
  const [rightId, setRightId] = useState(evaluatedCourses[1]?.id ?? '');

  const leftEval  = getEvaluationByCourseId(leftId);
  const rightEval = getEvaluationByCourseId(rightId);
  const leftCourse  = COURSES.find(c => c.id === leftId);
  const rightCourse = COURSES.find(c => c.id === rightId);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-black text-white">Compare Courses</h1>
        <p className="text-gray-400 mt-1">Side-by-side stat comparison</p>
      </div>

      {/* Selectors */}
      <div className="grid grid-cols-2 gap-4">
        {([['leftId', setLeftId, leftId], ['rightId', setRightId, rightId]] as const).map(([, setter, val]) => (
          <select
            key={val}
            value={val}
            onChange={e => setter(e.target.value)}
            className="bg-gray-900 border border-gray-700 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none focus:border-blue-500"
          >
            {evaluatedCourses.map(c => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        ))}
      </div>

      {leftEval && rightEval && leftCourse && rightCourse && (
        <>
          {/* Overlaid radar */}
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
            <div className="flex items-center gap-4 mb-3 text-sm">
              <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-blue-500 inline-block" />{leftCourse.name}</span>
              <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-orange-500 inline-block" />{rightCourse.name}</span>
            </div>
            <RadarChart scores={leftEval.scores} compareScores={rightEval.scores} size={300} />
          </div>

          {/* Score table */}
          <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-800">
                  <th className="text-left px-5 py-3 text-gray-400 font-semibold">Category</th>
                  <th className="text-right px-4 py-3 text-blue-400 font-semibold w-32">{leftCourse.name.split(' ').slice(0, 2).join(' ')}</th>
                  <th className="text-right px-4 py-3 text-orange-400 font-semibold w-32">{rightCourse.name.split(' ').slice(0, 2).join(' ')}</th>
                  <th className="text-right px-5 py-3 text-gray-400 font-semibold w-20">Winner</th>
                </tr>
              </thead>
              <tbody>
                {CATEGORIES.map(({ key, label }) => {
                  const l = leftEval.scores[key];
                  const r = rightEval.scores[key];
                  const winner = l > r ? 'left' : r > l ? 'right' : 'tie';
                  return (
                    <tr key={key} className="border-b border-gray-800/50">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: CATEGORY_COLORS[key] }} />
                          <span className="text-white">{label}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <ScoreBar score={l} max={20} color="#3b82f6" showLabel size="sm" />
                      </td>
                      <td className="px-4 py-3">
                        <ScoreBar score={r} max={20} color="#f97316" showLabel size="sm" />
                      </td>
                      <td className="px-5 py-3 text-right text-xs font-semibold">
                        {winner === 'tie' ? <span className="text-gray-500">TIE</span> :
                          winner === 'left' ? <span className="text-blue-400">◀</span> : <span className="text-orange-400">▶</span>}
                      </td>
                    </tr>
                  );
                })}
                <tr className="bg-gray-800/50">
                  <td className="px-5 py-3 font-bold text-white">TOTAL</td>
                  <td className="px-4 py-3 text-right font-black text-blue-400">{leftEval.scores.total_score.toFixed(1)}</td>
                  <td className="px-4 py-3 text-right font-black text-orange-400">{rightEval.scores.total_score.toFixed(1)}</td>
                  <td className="px-5 py-3 text-right text-xs font-bold">
                    {leftEval.scores.total_score > rightEval.scores.total_score
                      ? <span className="text-blue-400">◀ wins</span>
                      : leftEval.scores.total_score < rightEval.scores.total_score
                      ? <span className="text-orange-400">▶ wins</span>
                      : <span className="text-gray-500">TIE</span>}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
