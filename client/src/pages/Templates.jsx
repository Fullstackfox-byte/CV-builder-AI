import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Eye, LayoutTemplate, Search, X } from 'lucide-react';
import CVDocument, { TEMPLATES } from '../components/CVDocument';
import { useCV } from '../context/CVContext';
import { useToast } from '../context/ToastContext';
import { sampleCV } from '../utils/sampleCV';
import { cn } from '../utils/helpers';

export default function Templates() {
  const { cvs, cv, activeId, selectCV, updateCV } = useCV();
  const toast = useToast();
  const nav = useNavigate();
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('all');
  const [previewKey, setPreviewKey] = useState(null);

  const entries = Object.entries(TEMPLATES);
  const list = entries.filter(([k, t]) => {
    const matchCat = cat === 'all' || k === cat;
    const matchQ = `${k} ${t.label} ${t.desc}`.toLowerCase().includes(q.toLowerCase());
    return matchCat && matchQ;
  });

  const applyTemplate = (k) => {
    if (!cv) return nav('/create');
    updateCV((d) => { d.settings.template = k; });
    toast('Template applied');
    nav(`/editor/${cv.id}`);
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 lg:py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan/25 bg-cyan/10 px-3 py-1 text-xs font-semibold text-cyan">
            <LayoutTemplate size={13} aria-hidden="true" /> Single-Column ATS Layouts
          </span>
          <h1 className="mt-2.5 font-display text-2xl font-extrabold tracking-tight text-ink-primary sm:text-3xl">
            Resume Templates
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Previews use sample data. Choose a CV and apply any ATS-friendly layout.
          </p>
        </div>

        {cvs.length > 0 && (
          <label className="block w-full sm:w-64">
            <span className="label">Target CV</span>
            <select className="input" value={activeId || ''} onChange={(e) => selectCV(e.target.value)}>
              <option value="" disabled>Choose a CV</option>
              {cvs.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
            </select>
          </label>
        )}
      </div>

      {/* Filter bar + Search */}
      <div className="glass-card flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setCat('all')}
            className={cn(
              'rounded-xl px-3 py-1.5 text-xs font-semibold transition',
              cat === 'all'
                ? 'bg-gradient-to-r from-electric to-violet text-white shadow-md'
                : 'border border-white/10 bg-white/5 text-ink-secondary hover:text-ink-primary'
            )}
          >
            All ({entries.length})
          </button>
          {entries.map(([k, t]) => (
            <button
              key={k}
              type="button"
              onClick={() => setCat(k)}
              className={cn(
                'rounded-xl px-3 py-1.5 text-xs font-semibold transition',
                cat === k
                  ? 'bg-gradient-to-r from-electric to-violet text-white shadow-md'
                  : 'border border-white/10 bg-white/5 text-ink-secondary hover:text-ink-primary'
              )}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted" aria-hidden="true" />
          <input
            className="input pl-9"
            type="search"
            aria-label="Search templates"
            placeholder="Search templates..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
      </div>

      {!list.length && (
        <div className="glass-card py-12 text-center text-sm text-ink-secondary">
          No template matches that search.
        </div>
      )}

      <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {list.map(([k, t]) => {
          const active = cv?.settings?.template === k;
          return (
            <article key={k} className={cn('glass-card-hover group flex flex-col', active && 'border-cyan/50 ring-1 ring-cyan/30')}>
              <div className="relative flex h-80 justify-center overflow-hidden rounded-xl border border-white/10 bg-navy-950/90 p-3">
                <div aria-hidden="true" className="overflow-hidden rounded shadow-xl transition-transform duration-300 group-hover:scale-[1.03]" style={{ zoom: 0.34 }}>
                  <CVDocument cv={{ ...sampleCV, settings: { ...sampleCV.settings, template: k } }} />
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewKey(k)}
                  className="btn-ghost btn-sm absolute bottom-3 right-3 opacity-0 backdrop-blur-md transition-opacity group-hover:opacity-100 focus:opacity-100"
                >
                  <Eye size={13} /> Preview
                </button>
              </div>

              <div className="mt-4 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="h-3 w-3 rounded-full" style={{ background: t.accent }} />
                    <h2 className="font-display text-base font-bold text-ink-primary">{t.label}</h2>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-300">
                    <CheckCircle2 size={12} aria-hidden="true" /> ATS-Friendly
                  </span>
                </div>
                <p className="mt-1 text-xs text-ink-secondary">{t.desc}</p>
              </div>

              <div className="mt-4 flex items-center gap-2 border-t border-white/10 pt-3.5">
                <button type="button" className="btn-ghost btn-sm" onClick={() => setPreviewKey(k)}>
                  <Eye size={13} /> Zoom
                </button>
                <button type="button" className="btn-primary btn-sm ml-auto" onClick={() => applyTemplate(k)}>
                  {active ? 'Re-open in Editor' : cv ? 'Use Template' : 'Create CV'}
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* Template full preview modal */}
      {previewKey && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center overflow-auto bg-navy-950/80 p-4 backdrop-blur-md"
          onClick={() => setPreviewKey(null)}
        >
          <div className="relative my-6 animate-pop" onClick={(e) => e.stopPropagation()}>
            <div className="mb-3 flex items-center justify-between gap-4 rounded-2xl border border-white/15 bg-navy-900/90 px-4 py-2.5 backdrop-blur-xl">
              <span className="font-display text-sm font-bold text-ink-primary">
                {TEMPLATES[previewKey]?.label} Template Preview
              </span>
              <div className="flex items-center gap-2">
                <button type="button" className="btn-primary btn-sm" onClick={() => applyTemplate(previewKey)}>
                  {cv ? 'Use This Template' : 'Create CV'}
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewKey(null)}
                  className="rounded-lg p-1.5 text-ink-secondary hover:bg-white/10 hover:text-ink-primary"
                  aria-label="Close"
                >
                  <X size={18} />
                </button>
              </div>
            </div>
            <div className="max-w-full overflow-auto rounded-lg shadow-2xl" style={{ zoom: window.innerWidth < 900 ? 0.45 : 0.8 }}>
              <CVDocument cv={{ ...sampleCV, settings: { ...sampleCV.settings, template: previewKey } }} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
