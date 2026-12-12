import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Bot,
  FileCheck2,
  Gauge,
  LayoutTemplate,
  ShieldCheck,
  Sparkles,
  Wand2,
  X,
} from 'lucide-react';
import CVDocument, { TEMPLATES } from '../components/CVDocument';
import { ResumeHero3D } from '../components/Visual3D';
import { sampleCV } from '../utils/sampleCV';

const FEATURES = [
  {
    title: 'AI Resume Builder',
    desc: 'Answer guided profession-specific questions and turn your real experience into clean resume bullet points.',
    to: '/create',
    Icon: Wand2,
    accent: 'from-electric/30 to-cyan/20 text-cyan',
  },
  {
    title: 'ATS Score & Analysis',
    desc: 'Compare your CV against any job description to spot missing required skills and formatting checks.',
    to: '/analyzer',
    Icon: Gauge,
    accent: 'from-emerald-500/25 to-cyan/20 text-emerald-300',
  },
  {
    title: 'AI Resume Assistant',
    desc: 'Polish your summary, strengthen action verbs, and tighten wording with one click inside the AI workspace.',
    to: '/assistant',
    Icon: Bot,
    accent: 'from-violet/30 to-electric/25 text-violet-300',
  },
  {
    title: 'ATS-Friendly Templates',
    desc: 'Single-column layouts with selectable text and real A4 page formatting, ready for PDF download.',
    to: '/templates',
    Icon: LayoutTemplate,
    accent: 'from-sky-500/25 to-indigo-500/20 text-sky-300',
  },
];

const SHOWCASE_KEYS = ['modern', 'minimal', 'corporate'];

export default function Landing() {
  const nav = useNavigate();
  const [example, setExample] = useState(false);

  return (
    <div className="relative overflow-hidden">
      {/* Hero section */}
      <section className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 pb-14 pt-12 sm:px-6 lg:grid-cols-2 lg:py-20">
        <div className="animate-fadeUp">
          <div className="inline-flex items-center gap-2 rounded-full border border-violet-300/70 bg-violet-500/10 px-3.5 py-1.5 text-xs font-semibold text-violet-700 dark:border-cyan/30 dark:bg-cyan/10 dark:text-cyan dark:shadow-[0_0_24px_-6px_rgba(0,217,255,0.45)]">
            <Sparkles size={13} aria-hidden="true" /> AI-Powered &amp; ATS-Friendly Resume Platform
          </div>
          <h1 className="mt-5 font-display text-4xl font-extrabold leading-[1.08] tracking-tight text-ink-primary sm:text-5xl lg:text-6xl">
            Build Job-Ready Resumes{' '}
            <span className="bg-gradient-to-r from-electric via-violet to-fuchsia-500 bg-clip-text text-transparent dark:from-cyan dark:via-electric-400 dark:to-violet-400">
              That Beat ATS
            </span>
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-ink-secondary sm:text-lg">
            Tell us about your background, skills, and projects. ATSResumeIQ turns your facts into an ATS-friendly resume with job keyword matching and clean PDF export.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <button type="button" onClick={() => nav('/create')} className="btn-primary px-6 py-3.5 text-base">
              Create My Resume <ArrowRight size={18} aria-hidden="true" />
            </button>
            <button type="button" onClick={() => setExample(true)} className="btn-ghost px-6 py-3.5 text-base">
              See Example CV
            </button>
          </div>

          <p className="mt-5 flex items-center gap-2 text-xs text-ink-muted">
            <ShieldCheck size={15} className="text-cyan" aria-hidden="true" />
            Free to use. Autosaved in your browser — your data stays private.
          </p>
        </div>

        {/* 3D Hero Illustration + Floating Live A4 Card */}
        <div className="relative mx-auto flex w-full max-w-[440px] items-center justify-center py-4">
          <div className="pointer-events-none absolute inset-4 rounded-full bg-gradient-to-tr from-electric/30 via-violet/30 to-cyan/20 blur-3xl animate-pulseGlow" />

          <div className="relative flex flex-col items-center">
            <ResumeHero3D className="z-20 animate-float" />
            {/* Layered miniature live A4 sheet peeking behind for realism */}
            <div
              aria-hidden="true"
              className="tilt-3d pointer-events-none absolute -bottom-6 -left-6 z-10 hidden max-h-[290px] w-[220px] overflow-hidden rounded-xl border border-white/20 opacity-85 shadow-2xl sm:block"
            >
              <div style={{ zoom: 0.28 }}>
                <CVDocument cv={sampleCV} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Capability Strip */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="glass-panel grid gap-4 rounded-2xl p-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            [Wand2, '7-Step Guided Builder', 'Adapts to your profession'],
            [Gauge, 'Keyword Match Score', 'Check against real job posts'],
            [FileCheck2, 'A4 PDF Export', 'Selectable ATS-safe text'],
            [ShieldCheck, 'Private by Default', 'Photos never sent to AI'],
          ].map(([Icon, title, sub]) => (
            <div key={title} className="flex items-center gap-3 rounded-xl border border-white/5 bg-navy-950/50 px-3.5 py-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-electric/20 text-cyan">
                <Icon size={17} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="truncate font-display text-xs font-bold text-ink-primary">{title}</p>
                <p className="truncate text-[11px] text-ink-secondary">{sub}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-cyan">Platform Capabilities</span>
            <h2 className="mt-1 font-display text-2xl font-extrabold text-ink-primary sm:text-3xl">
              Everything you need to craft a standout CV
            </h2>
          </div>
          <Link to="/dashboard" className="btn-ghost btn-sm">
            Open Workspace <ArrowRight size={14} />
          </Link>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map(({ title, desc, to, Icon, accent }) => (
            <button
              key={to}
              type="button"
              onClick={() => nav(to)}
              className="glass-card-hover group flex flex-col justify-between text-left"
            >
              <div>
                <span className={`mb-4 grid h-12 w-12 place-items-center rounded-2xl border border-white/10 bg-gradient-to-br ${accent} transition-transform duration-300 group-hover:scale-105`}>
                  <Icon size={22} aria-hidden="true" />
                </span>
                <h3 className="font-display text-base font-bold text-ink-primary">{title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-ink-secondary">{desc}</p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-cyan">
                Explore <ArrowRight size={13} className="transition-transform group-hover:translate-x-1" />
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Template Preview Section */}
      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        <div className="glass-panel rounded-3xl p-6 sm:p-8">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-cyan">ATS-Friendly Layouts</span>
              <h2 className="mt-1 font-display text-2xl font-extrabold text-ink-primary">
                Clean, Recruiter-Ready Templates
              </h2>
              <p className="mt-1 text-sm text-ink-secondary">
                All {Object.keys(TEMPLATES).length} templates use single-column structure and selectable text for reliable ATS parsing.
              </p>
            </div>
            <Link to="/templates" className="btn-primary btn-sm">
              View All {Object.keys(TEMPLATES).length} Templates <ArrowRight size={14} />
            </Link>
          </div>

          <div className="grid gap-5 sm:grid-cols-3">
            {SHOWCASE_KEYS.map((k) => {
              const t = TEMPLATES[k];
              return (
                <button
                  key={k}
                  type="button"
                  onClick={() => nav('/templates')}
                  className="glass-subcard group text-left transition hover:-translate-y-1 hover:border-cyan/40"
                >
                  <div aria-hidden="true" className="flex h-56 justify-center overflow-hidden rounded-lg bg-navy-950/90 p-2">
                    <div style={{ zoom: 0.25 }}>
                      <CVDocument cv={{ ...sampleCV, settings: { ...sampleCV.settings, template: k } }} />
                    </div>
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    <span className="font-display text-sm font-bold text-ink-primary">{t.label}</span>
                    <span className="text-[11px] font-semibold text-cyan">ATS-Ready</span>
                  </div>
                  <p className="mt-0.5 text-xs text-ink-secondary">{t.desc}</p>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 bg-navy-900/60 py-8 text-sm text-ink-secondary">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 sm:px-6">
          <p className="font-display font-bold text-ink-primary">
            ATSResume<span className="text-cyan">IQ</span>
          </p>
          <nav aria-label="Footer" className="flex flex-wrap gap-5 text-xs">
            <Link to="/dashboard" className="hover:text-cyan">Dashboard</Link>
            <Link to="/create" className="hover:text-cyan">Create CV</Link>
            <Link to="/analyzer" className="hover:text-cyan">ATS Analyzer</Link>
            <Link to="/templates" className="hover:text-cyan">Templates</Link>
            <Link to="/privacy" className="hover:text-cyan">Privacy Notice</Link>
          </nav>
        </div>
      </footer>

      {/* Example CV Modal */}
      {example && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center overflow-auto bg-navy-950/80 p-4 backdrop-blur-md"
          onClick={() => setExample(false)}
        >
          <div className="relative my-6 animate-pop" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => setExample(false)}
              className="absolute -right-3 -top-3 z-10 grid h-9 w-9 place-items-center rounded-full border border-white/20 bg-navy-800 text-ink-primary shadow-xl hover:bg-electric"
              aria-label="Close"
            >
              <X size={18} aria-hidden="true" />
            </button>
            <div className="max-w-full overflow-auto rounded-lg shadow-2xl" style={{ zoom: window.innerWidth < 900 ? 0.45 : 0.85 }}>
              <CVDocument cv={sampleCV} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
