'use client';

import {
  Radar,
  RadarChart as RechartsRadar,
  PolarGrid,
  PolarAngleAxis,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import type { PowerScore } from '@/types';

interface RadarChartProps {
  scores: PowerScore;
  compareScores?: PowerScore;
  size?: number;
}

interface ChartEntry {
  category: string;
  value: number;
  compare?: number;
  fullMark: number;
}

const CustomTooltip = ({ active, payload }: { active?: boolean; payload?: Array<{ payload: ChartEntry }> }) => {
  if (active && payload && payload.length > 0) {
    const d = payload[0].payload;
    return (
      <div className="bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm">
        <p className="font-bold text-white">{d.category}</p>
        <p className="text-blue-400">{d.value.toFixed(1)} / 20</p>
        {d.compare !== undefined && (
          <p className="text-orange-400">{d.compare.toFixed(1)} / 20</p>
        )}
      </div>
    );
  }
  return null;
};

export function RadarChart({ scores, compareScores, size = 300 }: RadarChartProps) {
  const data: ChartEntry[] = [
    { category: 'Difficulty', value: scores.base_difficulty, compare: compareScores?.base_difficulty, fullMark: 20 },
    { category: 'Strategy',   value: scores.strategy_score,  compare: compareScores?.strategy_score,  fullMark: 20 },
    { category: 'Hazard',     value: scores.hazard_score,    compare: compareScores?.hazard_score,    fullMark: 20 },
    { category: 'Physical',   value: scores.physical_score,  compare: compareScores?.physical_score,  fullMark: 20 },
    { category: 'Immersion',  value: scores.immersion_score, compare: compareScores?.immersion_score, fullMark: 20 },
  ];

  return (
    <ResponsiveContainer width="100%" height={size}>
      <RechartsRadar data={data} margin={{ top: 10, right: 30, bottom: 10, left: 30 }}>
        <PolarGrid stroke="#374151" />
        <PolarAngleAxis
          dataKey="category"
          tick={{ fill: '#9ca3af', fontSize: 12, fontWeight: 600 }}
        />
        <Tooltip content={<CustomTooltip />} />
        <Radar
          name="Score"
          dataKey="value"
          stroke="#3b82f6"
          fill="#3b82f6"
          fillOpacity={0.3}
          strokeWidth={2}
        />
        {compareScores && (
          <Radar
            name="Compare"
            dataKey="compare"
            stroke="#f97316"
            fill="#f97316"
            fillOpacity={0.2}
            strokeWidth={2}
          />
        )}
      </RechartsRadar>
    </ResponsiveContainer>
  );
}
