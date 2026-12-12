import { useTheme } from '../context/ThemeContext';

/**
 * Bespoke 3D-styled SVG & CSS-perspective illustrations for ATSResumeIQ.
 * Theme-aware: renders deep midnight navy 3D graphics in Dark Mode and
 * frosted pearl-white & lavender-violet 3D graphics in Light Mode.
 */

export function ResumeHero3D({ compact = false, className = '' }) {
  const { theme } = useTheme();
  const light = theme === 'light';

  return (
    <div className={`relative select-none ${compact ? 'w-[210px] sm:w-[240px]' : 'w-[280px] sm:w-[350px]'} ${className}`} aria-hidden="true">
      {/* Ambient glowing aura */}
      <div
        className={`pointer-events-none absolute -inset-6 rounded-full blur-3xl animate-pulseGlow ${
          light
            ? 'bg-gradient-to-tr from-violet-400/35 via-indigo-300/35 to-cyan-300/30'
            : 'bg-gradient-to-tr from-electric/35 via-violet/35 to-cyan/25'
        }`}
      />

      {/* Decorative swirling orbital ring in light mode matching reference */}
      {light && (
        <svg viewBox="0 0 320 260" className="pointer-events-none absolute inset-0 z-0 h-full w-full opacity-75">
          <defs>
            <linearGradient id="swirlLight" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#818CF8" stopOpacity="0.45" />
              <stop offset="50%" stopColor="#A855F7" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.45" />
            </linearGradient>
          </defs>
          <ellipse cx="160" cy="134" rx="140" ry="68" fill="none" stroke="url(#swirlLight)" strokeWidth="8" transform="rotate(-18 160 134)" />
        </svg>
      )}

      {/* Back glass shadow layer for 3D depth */}
      <div className="relative mx-auto" style={{ transform: 'perspective(1100px) rotateY(-14deg) rotateX(7deg)' }}>
        <div
          className={`absolute -left-3 top-4 h-full w-full rounded-2xl backdrop-blur-md ${
            light
              ? 'border border-violet-300/60 bg-gradient-to-br from-violet-200/70 to-indigo-100/70'
              : 'border border-violet-400/25 bg-gradient-to-br from-violet/25 to-electric/15'
          }`}
        />

        {/* Main 3D Resume Document */}
        <svg
          viewBox="0 0 320 260"
          className={`relative z-10 w-full ${
            light
              ? 'drop-shadow-[0_24px_42px_rgba(99,102,241,0.32)]'
              : 'drop-shadow-[0_24px_45px_rgba(37,99,255,0.45)]'
          }`}
        >
          <defs>
            <linearGradient id="cardBgDark" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#1E2756" stopOpacity="0.96" />
              <stop offset="55%" stopColor="#141B3E" stopOpacity="0.94" />
              <stop offset="100%" stopColor="#1B1646" stopOpacity="0.96" />
            </linearGradient>
            <linearGradient id="cardBgLight" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="65%" stopColor="#F5F3FF" />
              <stop offset="100%" stopColor="#EDE9FE" />
            </linearGradient>
            <linearGradient id="accentGrad3d" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#4F46E5" />
              <stop offset="100%" stopColor="#7C3AED" />
            </linearGradient>
            <linearGradient id="cyanGrad3d" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#00D9FF" />
              <stop offset="100%" stopColor="#2563FF" />
            </linearGradient>
            <linearGradient id="emeraldGrad3d" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#10B981" />
              <stop offset="100%" stopColor="#059669" />
            </linearGradient>
          </defs>

          {/* Main glass card */}
          <rect
            x="24"
            y="18"
            width="234"
            height="206"
            rx="20"
            fill={light ? 'url(#cardBgLight)' : 'url(#cardBgDark)'}
            stroke={light ? 'rgba(139,92,246,0.38)' : 'rgba(167,178,208,0.28)'}
            strokeWidth="1.5"
          />
          <rect x="25" y="19" width="232" height="4" rx="2" fill={light ? 'url(#accentGrad3d)' : 'url(#cyanGrad3d)'} opacity={light ? '0.85' : '0.65'} />

          {/* Profile header */}
          <circle
            cx="64"
            cy="64"
            r="22"
            fill={light ? 'rgba(99,102,241,0.16)' : 'rgba(37,99,255,0.28)'}
            stroke={light ? '#6366F1' : 'url(#cyanGrad3d)'}
            strokeWidth="1.6"
          />
          <circle cx="64" cy="58" r="7" fill={light ? '#4F46E5' : '#F8FAFF'} opacity="0.92" />
          <path d="M51 77c2.5-6.5 23.5-6.5 26 0" fill={light ? '#4F46E5' : '#F8FAFF'} opacity="0.88" />

          {/* Name & Role skeleton lines */}
          <rect x="98" y="48" width="110" height="10" rx="5" fill={light ? '#312E81' : '#F8FAFF'} opacity="0.9" />
          <rect x="98" y="65" width="76" height="6" rx="3" fill={light ? '#7C3AED' : '#00D9FF'} opacity="0.85" />
          <rect x="98" y="77" width="96" height="5" rx="2.5" fill={light ? '#94A3B8' : '#A7B2D0'} opacity={light ? '0.55' : '0.45'} />

          {/* Section 1 */}
          <rect x="44" y="106" width="54" height="6" rx="3" fill={light ? 'url(#accentGrad3d)' : 'url(#cyanGrad3d)'} />
          <rect x="44" y="120" width="190" height="6" rx="3" fill={light ? '#94A3B8' : '#A7B2D0'} opacity={light ? '0.45' : '0.38'} />
          <rect x="44" y="132" width="164" height="6" rx="3" fill={light ? '#94A3B8' : '#A7B2D0'} opacity={light ? '0.35' : '0.28'} />

          {/* Section 2 - Skill pills */}
          <rect x="44" y="152" width="46" height="6" rx="3" fill="url(#accentGrad3d)" />
          <rect
            x="44"
            y="166"
            width="48"
            height="16"
            rx="8"
            fill={light ? 'rgba(79,70,229,0.12)' : 'rgba(37,99,255,0.26)'}
            stroke={light ? 'rgba(79,70,229,0.35)' : 'rgba(0,217,255,0.45)'}
            strokeWidth="1"
          />
          <rect
            x="98"
            y="166"
            width="58"
            height="16"
            rx="8"
            fill={light ? 'rgba(124,58,237,0.12)' : 'rgba(120,59,255,0.28)'}
            stroke={light ? 'rgba(124,58,237,0.32)' : 'rgba(167,178,208,0.3)'}
            strokeWidth="1"
          />
          <rect
            x="162"
            y="166"
            width="52"
            height="16"
            rx="8"
            fill={light ? 'rgba(14,165,233,0.12)' : 'rgba(0,217,255,0.16)'}
            stroke={light ? 'rgba(14,165,233,0.32)' : 'rgba(0,217,255,0.35)'}
            strokeWidth="1"
          />
          <rect x="44" y="190" width="128" height="6" rx="3" fill={light ? '#CBD5E1' : '#A7B2D0'} opacity={light ? '0.7' : '0.26'} />
          <rect x="44" y="202" width="98" height="6" rx="3" fill={light ? '#CBD5E1' : '#A7B2D0'} opacity={light ? '0.55' : '0.2'} />

          {/* Floating 3D AI Cube / Chip */}
          <g className="animate-floatSlow">
            <rect x="218" y="54" width="76" height="54" rx="14" fill="url(#accentGrad3d)" stroke="rgba(255,255,255,0.5)" strokeWidth="1.5" />
            <text x="256" y="88" textAnchor="middle" fill="#FFFFFF" fontSize="24" fontWeight="800" fontFamily="Sora, sans-serif">AI</text>
            <circle cx="284" cy="64" r="4" fill="#00D9FF" />
          </g>

          {/* Floating 3D ATS Verified Pill */}
          <g className="animate-float">
            <rect
              x="148"
              y="182"
              width="128"
              height="46"
              rx="14"
              fill={light ? '#0EA5E9' : '#0F1738'}
              stroke={light ? '#E0F2FE' : 'url(#cyanGrad3d)'}
              strokeWidth="1.6"
            />
            <text x="192" y="211" textAnchor="middle" fill="#FFFFFF" fontSize="18" fontWeight="800" fontFamily="Sora, sans-serif">ATS</text>
            <circle cx="242" cy="205" r="13" fill="url(#emeraldGrad3d)" />
            <path d="M236 205l4.2 4.2 8-8.4" fill="none" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          </g>

          {/* Decorative orbiting nodes */}
          <circle cx="28" cy="146" r="5" fill={light ? '#7C3AED' : '#00D9FF'} opacity="0.8" />
          <circle cx="294" cy="152" r="4" fill={light ? '#38BDF8' : '#783BFF'} opacity="0.9" />
          <circle cx="206" cy="24" r="3.5" fill={light ? '#6366F1' : '#F8FAFF'} opacity="0.7" />
        </svg>
      </div>
    </div>
  );
}

export function AssistantBot3D({ size = 'md', className = '' }) {
  const { theme } = useTheme();
  const light = theme === 'light';
  const dims = size === 'sm' ? 'w-28 h-28' : size === 'lg' ? 'w-44 h-44 sm:w-52 sm:h-52' : 'w-36 h-36';

  return (
    <div className={`relative grid place-items-center select-none ${dims} ${className}`} aria-hidden="true">
      <div
        className={`pointer-events-none absolute inset-2 rounded-full blur-2xl animate-pulseGlow ${
          light
            ? 'bg-gradient-to-tr from-violet-400/35 via-indigo-300/30 to-cyan-300/25'
            : 'bg-gradient-to-tr from-electric/40 via-violet/35 to-cyan/30'
        }`}
      />
      <svg
        viewBox="0 0 220 220"
        className={`relative z-10 h-full w-full animate-float ${
          light ? 'drop-shadow-[0_18px_32px_rgba(109,40,217,0.28)]' : 'drop-shadow-[0_18px_36px_rgba(37,99,255,0.45)]'
        }`}
      >
        <defs>
          <linearGradient id="botShellDark" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#3B82F6" />
            <stop offset="50%" stopColor="#2563FF" />
            <stop offset="100%" stopColor="#783BFF" />
          </linearGradient>
          <linearGradient id="botShellLight" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="65%" stopColor="#EDE9FE" />
            <stop offset="100%" stopColor="#DDD6FE" />
          </linearGradient>
          <linearGradient id="botVisor" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0F172A" />
            <stop offset="100%" stopColor="#1E293B" />
          </linearGradient>
          <linearGradient id="botTileDark" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#202B61" />
            <stop offset="100%" stopColor="#141B3E" />
          </linearGradient>
          <linearGradient id="botTileLight" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#4F46E5" />
            <stop offset="100%" stopColor="#7C3AED" />
          </linearGradient>
        </defs>

        {/* Orbiting holographic tiles */}
        <g className="animate-floatSlow">
          <rect
            x="16"
            y="138"
            width="42"
            height="44"
            rx="11"
            fill={light ? '#FFFFFF' : 'url(#botTileDark)'}
            stroke={light ? '#8B5CF6' : '#00D9FF'}
            strokeWidth="1.5"
          />
          <text x="37" y="168" textAnchor="middle" fill={light ? '#6D28D9' : '#00D9FF'} fontSize="22" fontWeight="800" fontFamily="Sora, sans-serif">A</text>
        </g>
        <g className="animate-floatSlow">
          <rect
            x="162"
            y="140"
            width="44"
            height="42"
            rx="11"
            fill={light ? 'url(#botTileLight)' : 'url(#botShellDark)'}
            stroke="rgba(255,255,255,0.45)"
            strokeWidth="1.4"
          />
          <text x="184" y="167" textAnchor="middle" fill="#FFFFFF" fontSize="16" fontWeight="800" fontFamily="Sora, sans-serif">AI</text>
        </g>

        {/* Antenna */}
        <line x1="110" y1="26" x2="110" y2="44" stroke={light ? '#7C3AED' : '#00D9FF'} strokeWidth="3.5" strokeLinecap="round" />
        <circle cx="110" cy="22" r="6" fill={light ? '#7C3AED' : '#00D9FF'} />

        {/* Ear cups */}
        <rect x="34" y="84" width="16" height="40" rx="8" fill={light ? '#6D28D9' : '#1E2756'} stroke={light ? '#C4B5FD' : '#00D9FF'} strokeWidth="1.5" />
        <rect x="170" y="84" width="16" height="40" rx="8" fill={light ? '#4F46E5' : '#1E2756'} stroke={light ? '#C4B5FD' : '#783BFF'} strokeWidth="1.5" />

        {/* Head shell */}
        <rect
          x="46"
          y="46"
          width="128"
          height="106"
          rx="44"
          fill={light ? 'url(#botShellLight)' : 'url(#botShellDark)'}
          stroke={light ? 'rgba(124,58,237,0.35)' : 'rgba(255,255,255,0.28)'}
          strokeWidth="1.8"
        />
        <path d="M74 56c20-6 52-6 72 0" fill="none" stroke={light ? 'rgba(255,255,255,0.95)' : 'rgba(255,255,255,0.35)'} strokeWidth="3" strokeLinecap="round" />

        {/* Visor */}
        <rect x="62" y="70" width="96" height="58" rx="24" fill="url(#botVisor)" stroke={light ? '#7C3AED' : 'rgba(0,217,255,0.45)'} strokeWidth="1.8" />

        {/* Glowing eyes + smile */}
        <ellipse cx="90" cy="96" rx="8" ry="11" fill="#00D9FF" />
        <ellipse cx="130" cy="96" rx="8" ry="11" fill="#00D9FF" />
        <circle cx="92" cy="92" r="2.5" fill="#FFFFFF" />
        <circle cx="132" cy="92" r="2.5" fill="#FFFFFF" />
        <path d="M98 112c6 6 18 6 24 0" fill="none" stroke="#00D9FF" strokeWidth="3" strokeLinecap="round" />

        {/* Base collar / floating ring */}
        <ellipse cx="110" cy="176" rx="44" ry="10" fill={light ? 'rgba(124,58,237,0.16)' : 'rgba(0,217,255,0.16)'} stroke={light ? 'rgba(124,58,237,0.35)' : 'rgba(0,217,255,0.45)'} strokeWidth="1.2" />
        <path d="M84 156c8 8 44 8 52 0" fill="none" stroke={light ? '#6D28D9' : '#783BFF'} strokeWidth="5" strokeLinecap="round" />

        {/* Sparkles */}
        <circle cx="38" cy="48" r="3" fill={light ? '#7C3AED' : '#00D9FF'} />
        <circle cx="184" cy="46" r="3.5" fill={light ? '#4F46E5' : '#F8FAFF'} opacity="0.8" />
      </svg>
    </div>
  );
}

export function DocumentBadge3D({ className = '' }) {
  const { theme } = useTheme();
  const light = theme === 'light';

  return (
    <div className={`relative h-16 w-16 shrink-0 select-none ${className}`} aria-hidden="true">
      <div className={`absolute inset-0 rounded-2xl blur-lg ${light ? 'bg-violet-400/25' : 'bg-gradient-to-br from-electric/35 to-violet/35'}`} />
      <svg viewBox="0 0 80 80" className="relative z-10 h-full w-full">
        <defs>
          <linearGradient id="docBadgeG" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#4F46E5" />
            <stop offset="100%" stopColor="#7C3AED" />
          </linearGradient>
        </defs>
        <rect
          x="14"
          y="10"
          width="44"
          height="58"
          rx="10"
          fill={light ? '#FFFFFF' : '#171D3D'}
          stroke={light ? 'rgba(124,58,237,0.32)' : 'rgba(167,178,208,0.3)'}
          strokeWidth="1.5"
        />
        <rect x="22" y="22" width="24" height="4" rx="2" fill={light ? '#7C3AED' : '#00D9FF'} />
        <rect x="22" y="32" width="28" height="3.5" rx="1.75" fill={light ? '#94A3B8' : '#A7B2D0'} opacity="0.55" />
        <rect x="22" y="40" width="22" height="3.5" rx="1.75" fill={light ? '#94A3B8' : '#A7B2D0'} opacity="0.4" />
        <rect x="22" y="48" width="26" height="3.5" rx="1.75" fill={light ? '#94A3B8' : '#A7B2D0'} opacity="0.3" />
        <circle cx="54" cy="54" r="14" fill="url(#docBadgeG)" stroke={light ? '#FFFFFF' : '#080B1A'} strokeWidth="2.5" />
        <path d="M48 54l4 4 8-8" fill="none" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
}
