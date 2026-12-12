import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  FilePlus2,
  FileText,
  Gauge,
  LayoutTemplate,
  Pencil,
  Plus,
  ScanSearch,
  Sparkles,
  Target,
  Trash2,
  X,
} from 'lucide-react';
import { useCV } from '../context/CVContext';
import { useToast } from '../context/ToastContext';
import { CV_PRESETS } from '../utils/defaultCV';
import { timeAgo } from '../utils/helpers';
import { TEMPLATES } from '../components/CVDocument';
import { AssistantBot3D, DocumentBadge3D, ResumeHero3D } from '../components/Visual3D';

export default function Dashboard() {
  const { cvs, cv, selectCV, createCV, deleteCV } = useCV();
  const nav = useNavigate();
  const toast = useToast();
  const [modal, setModal] = useState(false);
  const [title, setTitle] = useState('General CV');
  const [from, setFrom] = useState('');

  const named = cvs.find((c) => c.basics?.fullName);
  const first = named?.basics.fullName.split(' ')[0];
  const active = cv || cvs[0] || null;
  const result = active?.optimization?.result;
  const score = result?.score;

  const checkedCvs = useMemo(
    () => cvs.filter((c) => c.optimization).sort((a, b) => (b.optimization?.at || 0) - (a.optimization?.at || 0)),
    [cvs]
  );
  const latestCheckedScore = checkedCvs[0]?.optimization?.result?.score;

  const recentActivity = useMemo(() => {
    const events = [];
    cvs.forEach((c) => {
      if (c.updatedAt) {
        events.push({
          id: `${c.id}-edit`,
          title: c.title || 'Untitled CV',
          action: c.meta?.stage === 'done' ? 'Resume updated' : 'Draft edited',
          ts: c.updatedAt,
          cv: c,
        });
      }
      if (c.optimization?.at) {
        const s = c.optimization.result?.score;
        events.push({
          id: `${c.id}-ats`,
          title: c.title || 'Untitled CV',
          action: typeof s === 'number' ? `ATS check completed (${s}%)` : 'ATS check completed',
          ts: c.optimization.at,
          cv: c,
        });
      }
    });
    return events.sort((a, b) => b.ts - a.ts).slice(0, 4);
  }, [cvs]);

  const edit = (c, q = '') => {
    selectCV(c.id);
    nav(`/editor/${c.id}${q}`);
  };

  const create = () => {
    const id = createCV(title.trim() || 'Untitled CV', from || null);
    setModal(false);
    nav(from ? `/editor/${id}` : '/create');
  };

  const remove = (c) => {
    if (window.confirm(`Delete "${c.title}"? This cannot be undone.`)) {
      deleteCV(c.id);
      toast('CV deleted.', 'info');
    }
  };

  const stats = [
    {
      label: 'My CVs',
      value: cvs.length,
      sub: cvs.length === 1 ? 'Saved resume' : 'Saved resumes',
      Icon: FileText,
      accent: 'border-violet-200 bg-violet-100 text-violet-700 dark:border-cyan/25 dark:from-electric/25 dark:to-cyan/20 dark:bg-gradient-to-br dark:text-cyan',
      onClick: () => document.getElementById('cv-list')?.scrollIntoView({ behavior: 'smooth' }),
    },
    {
      label: 'Latest ATS Score',
      value: typeof latestCheckedScore === 'number' ? `${latestCheckedScore}%` : 'Not checked',
      sub: checkedCvs[0] ? checkedCvs[0].title : 'Run an ATS check',
      Icon: Gauge,
      accent: 'border-indigo-200 bg-indigo-100 text-indigo-700 dark:border-emerald-400/25 dark:from-emerald-500/25 dark:to-cyan/20 dark:bg-gradient-to-br dark:text-emerald-300',
      onClick: () => (active ? edit(active, '?tab=optimize') : nav('/analyzer')),
    },
    {
      label: 'Jobs Checked',
      value: checkedCvs.length,
      sub: 'Analyzed against descriptions',
      Icon: Target,
      accent: 'border-rose-200 bg-rose-100 text-rose-600 dark:border-violet-400/25 dark:from-violet/30 dark:to-electric/25 dark:bg-gradient-to-br dark:text-violet-300',
      onClick: () => nav('/analyzer'),
    },
    {
      label: 'ATS Templates',
      value: Object.keys(TEMPLATES).length,
      sub: 'Single-column PDF layouts',
      Icon: LayoutTemplate,
      accent: 'border-sky-200 bg-sky-100 text-sky-700 dark:border-sky-400/25 dark:from-sky-500/25 dark:to-indigo-500/20 dark:bg-gradient-to-br dark:text-sky-300',
      onClick: () => nav('/templates'),
    },
  ];

  const quickActions = [
    [FileText, 'My CVs', `${cvs.length} saved`, () => document.getElementById('cv-list')?.scrollIntoView({ behavior: 'smooth' })],
    [FilePlus2, 'Create New CV', 'Start a new version', () => setModal(true)],
    [Pencil, 'Edit CV', active ? active.title : 'Nothing to edit yet', () => (active ? edit(active) : setModal(true))],
    [Download, 'Download CV', 'Export as A4 PDF', () => (active ? edit(active, '?download=1') : nav('/create'))],
    [ScanSearch, 'ATS Score', typeof score === 'number' ? `${score}% (estimate)` : result ? 'Not enough keywords' : 'Not analyzed yet', () => (active ? edit(active, '?tab=optimize') : nav('/analyzer'))],
    [Target, 'Job Optimization', 'Tailor to a job post', () => (active ? edit(active, '?tab=optimize') : nav('/analyzer'))],
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6 lg:py-10">
      {/* Top greeting header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan/25 bg-cyan/10 px-3 py-1 text-xs font-semibold text-cyan">
            <Sparkles size={13} aria-hidden="true" /> ATSResumeIQ Workspace
          </div>
          <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight text-ink-primary sm:text-3xl">
            Welcome back, {first || 'there'} <span className="inline-block animate-floatSlow">👋</span>
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Build, optimize for job descriptions, and export clean ATS-friendly resumes.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button type="button" onClick={() => nav('/analyzer')} className="btn-ghost">
            <Gauge size={16} aria-hidden="true" /> ATS Analyzer
          </button>
          <button type="button" onClick={() => setModal(true)} className="btn-primary">
            <Plus size={16} aria-hidden="true" /> Create New CV
          </button>
        </div>
      </div>

      {/* Statistic glass cards */}
      <section aria-label="Workspace statistics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ label, value, sub, Icon, accent, onClick }) => (
          <button
            key={label}
            type="button"
            onClick={onClick}
            className="glass-card-hover group flex items-center gap-4 text-left"
          >
            <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl border bg-gradient-to-br ${accent} transition-transform duration-300 group-hover:scale-105`}>
              <Icon size={22} aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block text-xs font-semibold uppercase tracking-wider text-ink-secondary">{label}</span>
              <span className="mt-0.5 block font-display text-2xl font-extrabold text-ink-primary">{value}</span>
              <span className="block truncate text-xs text-ink-muted">{sub}</span>
            </span>
          </button>
        ))}
      </section>

      {/* Main 3D Hero Action Card + AI Assistant Banner */}
      <section className="grid gap-5 lg:grid-cols-12">
        <div className="glass-panel relative overflow-hidden rounded-3xl p-6 sm:p-8 lg:col-span-8">
          <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-violet/25 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-16 left-12 h-52 w-52 rounded-full bg-electric/20 blur-3xl" />

          <div className="relative z-10 flex flex-col items-center justify-between gap-6 md:flex-row">
            <div className="space-y-4">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-semibold text-cyan">
                <Sparkles size={12} /> Guided AI Resume Builder
              </span>
              <h2 className="font-display text-2xl font-extrabold leading-tight text-ink-primary sm:text-3xl">
                Create an ATS-Friendly Resume with the Power of AI
              </h2>
              <ul className="space-y-2 text-sm text-ink-secondary">
                <li className="flex items-center gap-2">
                  <CheckCircle2 size={15} className="shrink-0 text-cyan" /> Profession-tailored 7-step builder &amp; AI interview
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 size={15} className="shrink-0 text-cyan" /> Real-time keyword comparison against job descriptions
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 size={15} className="shrink-0 text-cyan" /> Clean single-column A4 templates ready for PDF export
                </li>
              </ul>
              <div className="flex flex-wrap gap-3 pt-1">
                <button type="button" onClick={() => nav('/create')} className="btn-primary">
                  Create New Resume <ArrowRight size={16} aria-hidden="true" />
                </button>
                <button type="button" onClick={() => nav('/templates')} className="btn-ghost">
                  Browse Templates
                </button>
              </div>
            </div>

            <ResumeHero3D compact className="shrink-0" />
          </div>
        </div>

        {/* AI Assistant Featured Card */}
        <div className="glass-panel relative flex flex-col justify-between overflow-hidden rounded-3xl p-6 lg:col-span-4">
          <div className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-cyan/15 blur-3xl" />
          <div className="relative z-10 flex items-start justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1 rounded-full border border-violet-400/30 bg-violet/20 px-2.5 py-0.5 text-[11px] font-semibold text-violet-300">
                <Bot size={12} /> AI Assistant
              </span>
              <h2 className="mt-2.5 font-display text-xl font-bold text-ink-primary">AI Resume Assistant</h2>
              <p className="mt-1.5 text-sm text-ink-secondary">
                Polish summaries, sharpen action verbs, or optimize bullets for ATS clarity.
              </p>
            </div>
            <AssistantBot3D size="sm" className="-mr-2 -mt-2 shrink-0" />
          </div>

          <div className="relative z-10 mt-5 space-y-2.5">
            <button type="button" onClick={() => nav('/assistant')} className="btn-primary w-full justify-between">
              <span>Open AI Assistant</span>
              <ArrowRight size={16} aria-hidden="true" />
            </button>
            <button type="button" onClick={() => (active ? edit(active, '?tab=optimize') : nav('/analyzer'))} className="btn-ghost w-full justify-between">
              <span>Analyze Job Match</span>
              <Gauge size={16} aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {/* Quick Actions Grid */}
      <section aria-label="Quick actions">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-ink-primary">Quick Actions</h2>
        </div>
        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {quickActions.map(([Icon, t, sub, fn]) => (
            <button
              key={t}
              type="button"
              onClick={fn}
              className="glass-card-hover group flex items-center gap-4 text-left"
            >
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-electric/30 bg-gradient-to-br from-electric/25 to-violet/25 text-cyan transition group-hover:scale-105">
                <Icon size={20} aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-display text-sm font-bold text-ink-primary">{t}</span>
                <span className="block truncate text-xs text-ink-secondary">{sub}</span>
              </span>
              <ArrowRight size={15} className="shrink-0 text-ink-muted transition-transform group-hover:translate-x-1 group-hover:text-cyan" aria-hidden="true" />
            </button>
          ))}
        </div>
      </section>

      {/* My CVs Section */}
      <section id="cv-list" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-extrabold text-ink-primary">My CVs</h2>
            <p className="text-xs text-ink-secondary">Select a resume to edit, duplicate, analyze, or export to PDF.</p>
          </div>
          <button type="button" onClick={() => setModal(true)} className="btn-primary btn-sm">
            <Plus size={15} aria-hidden="true" /> New CV
          </button>
        </div>

        {cvs.length === 0 ? (
          <div className="glass-card flex flex-col items-center py-14 text-center">
            <DocumentBadge3D className="mb-4" />
            <h3 className="font-display text-lg font-bold text-ink-primary">No CVs created yet</h3>
            <p className="mt-1 max-w-md text-sm text-ink-secondary">
              Create your first resume using our 7-step guided builder. Your drafts are autosaved automatically.
            </p>
            <button type="button" onClick={() => nav('/create')} className="btn-primary mt-5">
              Create My CV <ArrowRight size={16} aria-hidden="true" />
            </button>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {cvs.map((c) => {
              const isActive = c.id === active?.id;
              const atsScore = c.optimization?.result?.score;
              return (
                <article
                  key={c.id}
                  className={`glass-card-hover flex flex-col justify-between ${isActive ? 'border-cyan/45 ring-1 ring-cyan/25' : ''}`}
                >
                  <div>
                    <div className="flex items-start gap-3">
                      <DocumentBadge3D className="!h-12 !w-12" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="truncate font-display text-base font-bold text-ink-primary">{c.title}</h3>
                          {isActive && (
                            <span className="shrink-0 rounded-full border border-cyan/40 bg-cyan/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-cyan">
                              Active
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 truncate text-xs text-ink-secondary">
                          {c.basics?.fullName || 'Unnamed'}{c.career?.targetRole ? ` · ${c.career.targetRole}` : ''}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-1.5">
                      <span className="chip">{TEMPLATES[c.settings?.template]?.label || 'Modern'}</span>
                      {c.optimization?.result && (
                        <span className="chip border-emerald-400/30 bg-emerald-500/15 text-emerald-300">
                          {typeof atsScore === 'number' ? `ATS ${atsScore}%` : 'ATS N/A'}
                        </span>
                      )}
                      {c.meta?.stage !== 'done' && (
                        <span className="chip border-amber-400/35 bg-amber-500/15 text-amber-300">Draft</span>
                      )}
                    </div>

                    <p className="mt-3 flex items-center gap-1.5 text-xs text-ink-muted">
                      <Clock size={12} aria-hidden="true" /> Updated {timeAgo(c.updatedAt)}
                    </p>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-white/10 pt-4">
                    <button
                      type="button"
                      onClick={() => (c.meta?.stage === 'done' ? edit(c) : (selectCV(c.id), nav('/create')))}
                      className="btn-primary btn-sm"
                    >
                      <Pencil size={13} aria-hidden="true" /> {c.meta?.stage === 'done' ? 'Edit' : 'Continue'}
                    </button>
                    <button
                      type="button"
                      onClick={() => edit(c, '?download=1')}
                      className="btn-ghost btn-sm"
                      aria-label={`Download ${c.title}`}
                      title="Download PDF"
                    >
                      <Download size={13} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const id = createCV(`${c.title} (copy)`, c.id);
                        toast('Duplicated.');
                        nav(`/editor/${id}`);
                      }}
                      className="btn-ghost btn-sm"
                      aria-label={`Duplicate ${c.title}`}
                      title="Duplicate"
                    >
                      <Copy size={13} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => remove(c)}
                      className="btn-ghost btn-sm ml-auto border-rose-500/25 text-rose-400 hover:border-rose-400/50 hover:bg-rose-500/15"
                      aria-label={`Delete ${c.title}`}
                      title="Delete"
                    >
                      <Trash2 size={13} aria-hidden="true" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Recent Activity (only real recorded actions) */}
      {recentActivity.length > 0 && (
        <section aria-label="Recent activity" className="glass-card">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-ink-primary">Recent Activity</h2>
            <span className="text-xs text-ink-muted">Local &amp; synced workspace log</span>
          </div>
          <ul className="divide-y divide-white/10">
            {recentActivity.map((ev) => (
              <li key={ev.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="h-2 w-2 shrink-0 rounded-full bg-cyan" />
                  <span className="truncate font-semibold text-ink-primary">{ev.title}</span>
                  <span className="text-xs text-ink-secondary">{ev.action}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-ink-muted">{timeAgo(ev.ts)}</span>
                  <button
                    type="button"
                    onClick={() => edit(ev.cv)}
                    className="text-xs font-semibold text-cyan hover:underline"
                  >
                    Open
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Create New CV Modal */}
      {modal && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-navy-950/75 p-4 backdrop-blur-md"
          onClick={() => setModal(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="new-cv-title"
            className="glass-panel w-full max-w-md animate-pop rounded-3xl p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 id="new-cv-title" className="font-display text-lg font-extrabold text-ink-primary">
                Create a new CV
              </h3>
              <button
                type="button"
                onClick={() => setModal(false)}
                className="rounded-lg p-1.5 text-ink-secondary hover:bg-white/10 hover:text-ink-primary"
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>
            <label className="label" htmlFor="new-cv-name">Version name</label>
            <input
              id="new-cv-name"
              className="input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Frontend Developer CV"
            />
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {CV_PRESETS.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setTitle(p)}
                  className="chip hover:border-cyan/45 hover:bg-electric/20 hover:text-white"
                >
                  {p}
                </button>
              ))}
            </div>
            <label className="label mt-4" htmlFor="new-cv-from">Start from</label>
            <select
              id="new-cv-from"
              className="input"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
            >
              <option value="">Blank CV (guided 7-step form)</option>
              {cvs.map((c) => (
                <option key={c.id} value={c.id}>
                  Copy of &quot;{c.title}&quot;
                </option>
              ))}
            </select>
            <button type="button" onClick={create} className="btn-primary mt-6 w-full">
              Create CV <ArrowRight size={16} aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
