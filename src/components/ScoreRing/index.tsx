interface ScoreRingProps {
  score: number;
  colorClass: string;
  subLabel?: string;
}

const RING_RADIUS = 36;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export function ScoreRing({ score, colorClass, subLabel }: ScoreRingProps) {
  const offset = RING_CIRCUMFERENCE * (1 - score / 100);
  return (
    <div className={`relative w-20 h-20 shrink-0 ${colorClass}`}>
      <svg viewBox="0 0 80 80" className="w-full h-full -rotate-90">
        <circle
          cx="40"
          cy="40"
          r={RING_RADIUS}
          stroke="currentColor"
          strokeOpacity="0.15"
          strokeWidth="6"
          fill="none"
        />
        <circle
          cx="40"
          cy="40"
          r={RING_RADIUS}
          stroke="currentColor"
          strokeWidth="6"
          strokeLinecap="round"
          fill="none"
          strokeDasharray={RING_CIRCUMFERENCE}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-xl font-medium text-primary leading-none">
          {score}
        </span>
        {subLabel && (
          <span className="text-[10px] text-muted mt-0.5">{subLabel}</span>
        )}
      </div>
    </div>
  );
}
