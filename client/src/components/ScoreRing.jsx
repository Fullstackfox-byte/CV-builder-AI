import { useTheme } from '../context/ThemeContext';

// score = number (0-100) or null when there were not enough keywords to estimate one.
export default function ScoreRing({ score, size = 128, label }) {
  const { theme } = useTheme();
  const light = theme === 'light';
  const r = 42;
  const c = 2 * Math.PI * r;
  const has = typeof score === 'number' && !Number.isNaN(score);
  const value = has ? Math.max(0, Math.min(100, score)) : 0;

  const gradId = `scoreGrad-${theme}-${size}-${value >= 75 ? 'hi' : value >= 50 ? 'mid' : 'lo'}`;
  const stops = !has
    ? ['#64748b', '#94a3b8']
    : value >= 75
    ? light ? ['#22C55E', '#10B981'] : ['#00D9FF', '#10B981']
    : value >= 50
    ? ['#2563FF', '#F59E0B']
    : ['#F43F5E', '#FB7185'];

  const glowColor = !has
    ? 'rgba(148,163,184,0.14)'
    : value >= 75
    ? 'rgba(0, 217, 255, 0.28)'
    : value >= 50
    ? 'rgba(245, 158, 11, 0.25)'
    : 'rgba(244, 63, 94, 0.28)';

  return (
    <div className="relative inline-flex shrink-0 items-center justify-center" style={{ width: size, height: size }}>
      <div className="pointer-events-none absolute inset-2 rounded-full blur-xl" style={{ background: glowColor }} />
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        className="relative z-10"
        role="img"
        aria-label={has ? `ATS match score ${value}%` : 'ATS match score not available'}
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={stops[0]} />
            <stop offset="100%" stopColor={stops[1]} />
          </linearGradient>
        </defs>
        <circle
          cx="50"
          cy="50"
          r={r}
          fill="var(--score-ring-bg)"
          stroke="var(--score-ring-track)"
          strokeWidth="9"
          strokeDasharray={has ? undefined : '4 5'}
        />
        {has && (
          <circle
            cx="50"
            cy="50"
            r={r}
            fill="none"
            stroke={`url(#${gradId})`}
            strokeWidth="9"
            strokeLinecap="round"
            strokeDasharray={c}
            strokeDashoffset={c - (c * value) / 100}
            transform="rotate(-90 50 50)"
            style={{ transition: 'stroke-dashoffset .85s cubic-bezier(.22,1,.36,1)' }}
          />
        )}
        <text
          x="50"
          y={label ? 49 : has ? 55 : 54}
          textAnchor="middle"
          fontSize={has ? 22 : 16}
          fontWeight="800"
          fontFamily="Sora, Inter, sans-serif"
          fill={has ? 'var(--score-text)' : 'rgb(var(--ink-secondary))'}
        >
          {has ? `${value}%` : 'N/A'}
        </text>
        {label && (
          <text x="50" y="63" textAnchor="middle" fontSize="8" fontWeight="600" fill="rgb(var(--ink-secondary))">
            {label}
          </text>
        )}
      </svg>
    </div>
  );
}
