'use client';

interface ScoreSliderProps {
  label: string;
  description?: string;
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
}

const COLORS = ['#ef4444','#f97316','#f59e0b','#eab308','#84cc16','#22c55e','#10b981','#14b8a6','#3b82f6','#8b5cf6','#a855f7'];

export function ScoreSlider({ label, description, value, onChange, min = 0, max = 10 }: ScoreSliderProps) {
  return (
    <div className="space-y-2">
      <div className="flex justify-between items-baseline">
        <div>
          <span className="font-medium text-white">{label}</span>
          {description && <p className="text-xs text-gray-400 mt-0.5">{description}</p>}
        </div>
        <span
          className="text-2xl font-black font-mono w-8 text-right"
          style={{ color: COLORS[Math.round(value)] }}
        >
          {value}
        </span>
      </div>
      <div className="flex items-center gap-3">
        <span className="text-xs text-gray-500 w-4">0</span>
        <input
          type="range"
          min={min}
          max={max}
          step={1}
          value={value}
          onChange={e => onChange(Number(e.target.value))}
          className="flex-1 accent-blue-500 cursor-pointer"
        />
        <span className="text-xs text-gray-500 w-4">10</span>
      </div>
      <div className="flex justify-between px-7">
        {Array.from({ length: 11 }, (_, i) => (
          <div
            key={i}
            className={`w-1 h-1 rounded-full ${i <= value ? 'bg-blue-500' : 'bg-gray-700'}`}
          />
        ))}
      </div>
    </div>
  );
}
