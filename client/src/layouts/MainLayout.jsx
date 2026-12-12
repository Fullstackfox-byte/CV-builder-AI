import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  ArrowRight,
  Bot,
  FilePlus2,
  Gauge,
  Home,
  LayoutDashboard,
  LayoutTemplate,
  Shield,
  Sparkles,
} from 'lucide-react';
import Logo from '../components/Logo';
import ThemeToggle from '../components/ThemeToggle';
import { useCV } from '../context/CVContext';

const NAV = [
  ['/', 'Home', Home],
  ['/dashboard', 'Dashboard', LayoutDashboard],
  ['/create', 'Create CV', FilePlus2],
  ['/analyzer', 'ATS Analyzer', Gauge],
  ['/assistant', 'AI Assistant', Bot],
  ['/templates', 'Templates', LayoutTemplate],
  ['/privacy', 'Privacy', Shield],
];

export default function MainLayout() {
  const { pathname } = useLocation();
  const { cvs, cv } = useCV();
  const home = pathname === '/';
  const active = cv || cvs[0];
  const latestScore = active?.optimization?.result?.score;

  return (
    <div className={home ? 'flex min-h-[100dvh] flex-col lg:h-[100dvh] lg:overflow-hidden' : 'min-h-[100dvh] lg:flex'}>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[200] focus:rounded-lg focus:bg-navy-800 focus:px-4 focus:py-2 focus:text-ink-primary focus:ring-2 focus:ring-cyan"
      >
        Skip to content
      </a>

      {home ? (
        <header className="sticky top-0 z-40 shrink-0 border-b border-white/10 bg-navy-950/75 backdrop-blur-xl">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3.5">
            <Logo />
            <nav aria-label="Main" className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <Link to="/assistant" className="nav-item hidden sm:inline-flex">AI Assistant</Link>
              <Link to="/templates" className="nav-item">Templates</Link>
              <Link to="/analyzer" className="nav-item hidden md:inline-flex">ATS Analyzer</Link>
              <Link to="/dashboard" className="nav-item">Dashboard</Link>
              <ThemeToggle compact className="ml-0.5" />
              <Link to="/create" className="btn-primary btn-sm ml-1">
                Get Started <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </nav>
          </div>
        </header>
      ) : (
        <header className="sticky top-0 z-40 border-b border-white/10 bg-navy-900/85 backdrop-blur-xl lg:h-[100dvh] lg:w-64 lg:shrink-0 lg:border-b-0 lg:border-r">
          <div className="flex h-full flex-col gap-4 p-4">
            <div className="flex items-center justify-between gap-2">
              <Logo />
              <div className="flex items-center gap-2">
                <ThemeToggle compact />
                <span className="inline-flex items-center gap-1 rounded-full border border-cyan/30 bg-cyan/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-cyan lg:hidden">
                  <Sparkles size={10} /> AI
                </span>
              </div>
            </div>

            <nav aria-label="Main" className="flex gap-1.5 overflow-x-auto pb-1 lg:flex-1 lg:flex-col lg:overflow-visible lg:pb-0">
              {NAV.map(([to, label, Icon]) => (
                <NavLink key={to} to={to} end className="nav-item shrink-0">
                  <Icon size={17} aria-hidden="true" />
                  <span>{label}</span>
                </NavLink>
              ))}
            </nav>

            {/* Desktop sidebar workspace summary card */}
            <div className="hidden rounded-2xl border border-white/10 bg-gradient-to-br from-electric/15 via-navy-800/80 to-violet/20 p-3.5 lg:block">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-ink-secondary">Workspace</span>
                <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
              </div>
              <p className="mt-1.5 truncate text-sm font-bold text-ink-primary">
                {active ? active.title : 'No active CV'}
              </p>
              <p className="mt-0.5 text-xs text-ink-secondary">
                {typeof latestScore === 'number'
                  ? `Last ATS check: ${latestScore}%`
                  : `${cvs.length} saved ${cvs.length === 1 ? 'resume' : 'resumes'}`}
              </p>
              <Link
                to={active ? `/editor/${active.id}` : '/create'}
                className="btn-ghost btn-sm mt-3 w-full justify-center"
              >
                {active ? 'Open Active Editor' : 'Create First CV'}
              </Link>
            </div>
          </div>
        </header>
      )}

      <main id="main" tabIndex={-1} className={home ? 'min-h-0 min-w-0 flex-1 overflow-hidden outline-none' : 'min-w-0 flex-1 outline-none'}>
        <Outlet />
      </main>
    </div>
  );
}
