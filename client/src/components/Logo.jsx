import { Link } from 'react-router-dom';

export default function Logo({ to = '/', compact = false }) {
  return (
    <Link to={to} className="group inline-flex items-center gap-2.5 text-lg font-extrabold tracking-tight text-ink-primary">
      <span className="relative grid h-9 w-9 place-items-center rounded-xl border border-white/15 bg-gradient-to-br from-electric/25 to-violet/30 shadow-[0_8px_24px_-6px_rgba(37,99,255,0.65)] transition-transform duration-300 group-hover:scale-105">
        <svg width="22" height="22" viewBox="0 0 32 32" aria-hidden="true">
          <defs>
            <linearGradient id="atsLogoGrad" x1="0" y1="1" x2="1" y2="0">
              <stop stopColor="#00D9FF" />
              <stop offset="0.5" stopColor="#2563FF" />
              <stop offset="1" stopColor="#783BFF" />
            </linearGradient>
          </defs>
          <path fill="url(#atsLogoGrad)" d="M13 3h6l11 26h-7l-7-18-7 18H2z" />
        </svg>
      </span>
      {!compact && (
        <span className="font-display text-lg font-extrabold tracking-tight">
          ATSResume<span className="bg-gradient-to-r from-cyan to-violet-400 bg-clip-text text-transparent">IQ</span>
        </span>
      )}
    </Link>
  );
}
