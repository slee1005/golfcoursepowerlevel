'use client';

interface ScoreBarProps {
  score: number;
  max?: number;
  color?: string;
  showLabel?: boolean;
  size?: 'sm' | 'md';
}

export function ScoreBar({ score, max = 20, color = '#3b82f6', showLabel = true, size = 'md' }: ScoreBarProps) {
  const pct = Math.min(100, (score / max) * 100);
  const h = size === 'sm' ? 'h-2' : 'h-3';

  return (
    <div className="flex items-center gap-2">
      <div className={`flex-1 bg-gray-800 rounded-full ${h} overflow-hidden`}>
        <div
          className={`${h} rounded-full transition-all duration-500`}
          style={{ width: `${pct}%`, backgroundColor: color }}
        />
      </div>
      {showLabel && (
        <span className="text-sm font-mono font-bold text-white w-12 text-right">
          {score.toFixed(1)}/{max}
        </span>
      )}
    </div>
  );
}
