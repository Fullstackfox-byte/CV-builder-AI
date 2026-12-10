// score = number (0-100) or null when there were not enough keywords to estimate one.
export default function ScoreRing({ score, size = 110 }) {
  const r = 44, c = 2 * Math.PI * r;
  const has = typeof score === 'number' && !Number.isNaN(score);
  const value = has ? Math.max(0, Math.min(100, score)) : 0;
  const color = !has ? '#94a3b8' : value >= 75 ? '#10b981' : value >= 50 ? '#f59e0b' : '#ef4444';
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" role="img" aria-label={has ? `ATS match score ${value}%` : 'ATS match score not available'}>
      <circle cx="50" cy="50" r={r} fill="none" stroke="#e2e8f0" strokeWidth="9" strokeDasharray={has ? undefined : '4 5'} />
      {has && <circle cx="50" cy="50" r={r} fill="none" stroke={color} strokeWidth="9" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c - (c * value) / 100} transform="rotate(-90 50 50)" style={{ transition: 'stroke-dashoffset .8s ease' }} />}
      <text x="50" y={has ? 56 : 55} textAnchor="middle" fontSize={has ? 22 : 16} fontWeight="800" fill={has ? '#0f172a' : '#64748b'}>{has ? `${value}%` : 'N/A'}</text>
    </svg>
  );
}