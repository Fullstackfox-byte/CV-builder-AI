import { useEffect, useId, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  Download,
  Eye,
  FileText,
  Palette,
  Pencil,
  Printer,
  Save,
  Sparkles,
  Target,
} from 'lucide-react';
import Logo from '../components/Logo';
import ThemeToggle from '../components/ThemeToggle';
import CVPreview from '../components/CVPreview';
import DesignPanel from '../components/DesignPanel';
import JobOptimizer from '../components/JobOptimizer';
import AIText from '../components/AIText';
import { STEPS, stepMeta } from '../components/steps';
import { useCV } from '../context/CVContext';
import { useToast } from '../context/ToastContext';
import { ai } from '../services/api';
import { cn, printCV } from '../utils/helpers';

const TABS = [
  ['content', 'Content', Pencil],
  ['design', 'Design', Palette],
  ['optimize', 'Optimize', Target],
];

function hasSectionData(cv, sid) {
  if (sid === 'summary') return !!cv.summary?.trim();
  if (sid === 'career') return !!cv.career?.profession;
  if (sid === 'basic') return !!(cv.basics?.fullName && cv.basics?.email);
  if (sid === 'education') return cv.education?.some((e) => e.degree || e.school);
  if (sid === 'skills') return (cv.skills?.technical?.length || 0) + (cv.skills?.soft?.length || 0) > 0;
  if (sid === 'projects') return cv.projects?.some((p) => p.name);
  if (sid === 'experience') return cv.experience?.some((x) => x.company || x.position);
  if (sid === 'achievements') return cv.achievements?.some((a) => a.text) || cv.extras?.some((x) => x.title);
  return false;
}

function Accordion({ title, Icon, open, complete, onToggle, children }) {
  const id = useId();
  return (
    <div
      className={cn(
        'overflow-hidden rounded-2xl border transition-colors',
        open
          ? 'border-cyan/35 bg-navy-800/85 shadow-[0_14px_30px_-18px_rgba(37,99,255,0.6)]'
          : 'border-white/10 bg-navy-900/65 hover:border-white/20'
      )}
    >
      <h3>
        <button
          type="button"
          id={`${id}-btn`}
          onClick={onToggle}
          aria-expanded={open}
          aria-controls={`${id}-panel`}
          className="flex w-full items-center justify-between px-4 py-3.5 text-left"
        >
          <span className="flex items-center gap-2.5 text-sm font-bold text-ink-primary">
            <span className={cn('grid h-7 w-7 place-items-center rounded-lg border', open ? 'border-cyan/40 bg-electric/25 text-cyan' : 'border-white/10 bg-white/5 text-ink-secondary')}>
              <Icon size={15} aria-hidden="true" />
            </span>
            <span>{title}</span>
          </span>
          <span className="flex items-center gap-2">
            {complete && <CheckCircle2 size={15} className="text-emerald-400" aria-label="Completed" />}
            <ChevronDown size={17} aria-hidden="true" className={cn('text-ink-secondary transition-transform duration-200', open && 'rotate-180 text-cyan')} />
          </span>
        </button>
      </h3>
      {open && (
        <div id={`${id}-panel`} role="region" aria-labelledby={`${id}-btn`} className="border-t border-white/10 p-4">
          {children}
        </div>
      )}
    </div>
  );
}

export default function Editor() {
  const { id } = useParams();
  const [params, setParams] = useSearchParams();
  const { cvs, cv, activeId, selectCV, updateCV, renameCV, saveNow, saveState } = useCV();
  const toast = useToast();
  const nav = useNavigate();
  const [tab, setTab] = useState(params.get('tab') || 'content');
  const [mobile, setMobile] = useState('edit');
  const [openId, setOpenId] = useState('summary');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (id && id !== activeId && cvs.some((c) => c.id === id)) selectCV(id);
  }, [id, activeId, cvs, selectCV]);
  useEffect(() => {
    if (id && cvs.length && !cvs.some((c) => c.id === id)) nav('/dashboard', { replace: true });
  }, [id, cvs, nav]);
  useEffect(() => {
    if (params.get('download') && cv) {
      const t = setTimeout(() => {
        printCV(cv.basics.fullName);
        setParams({}, { replace: true });
      }, 700);
      return () => clearTimeout(t);
    }
  }, [cv?.id]); // eslint-disable-line

  if (!cv || cv.id !== id) {
    return (
      <div role="status" aria-live="polite" className="flex h-[100dvh] items-center justify-center bg-navy-950 text-sm text-ink-secondary">
        Loading your CV...
      </div>
    );
  }

  const genSummary = async () => {
    setBusy(true);
    try {
      const r = await ai.summary(cv);
      updateCV((d) => { d.summary = r.summary; });
    } catch (e) {
      toast(e.message, 'error');
    } finally {
      setBusy(false);
    }
  };
  const save = async () => {
    await saveNow();
    toast('Draft saved.');
  };
  const pdf = () => {
    toast('In the print dialog choose "Save as PDF" (A4, margins: Default, headers/footers off).', 'info');
    setTimeout(() => printCV(cv.basics.fullName), 400);
  };

  return (
    <div className="flex h-[100dvh] flex-col bg-navy-950 text-ink-primary print:hidden">
      <header className="flex h-16 shrink-0 items-center gap-2.5 border-b border-white/10 bg-navy-900/90 px-3 backdrop-blur-xl sm:px-5">
        <button
          type="button"
          onClick={() => nav('/dashboard')}
          className="rounded-xl border border-white/10 bg-white/5 p-2 text-ink-secondary transition hover:border-cyan/35 hover:text-ink-primary"
          aria-label="Back to dashboard"
        >
          <ArrowLeft size={18} aria-hidden="true" />
        </button>
        <div className="hidden sm:block"><Logo /></div>
        <input
          value={cv.title}
          onChange={(e) => renameCV(cv.id, e.target.value)}
          className="min-w-0 flex-1 rounded-xl border border-transparent bg-white/5 px-3 py-1.5 font-display text-sm font-semibold text-ink-primary transition hover:border-white/15 focus:border-electric focus:bg-navy-950 focus:outline-none sm:max-w-xs sm:flex-none"
          aria-label="CV title"
        />
        <span aria-live="polite" className="hidden items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-ink-secondary md:inline-flex">
          <span className={`h-1.5 w-1.5 rounded-full ${saveState === 'saving' ? 'bg-amber-400 animate-pulse' : 'bg-emerald-400'}`} />
          {saveState === 'saving' ? 'Saving...' : 'Saved'}
        </span>
        <div className="ml-auto flex items-center gap-2">
          <ThemeToggle compact />
          <button type="button" onClick={save} className="btn-ghost btn-sm" aria-label="Save draft">
            <Save size={14} aria-hidden="true" /><span className="hidden lg:inline">Save Draft</span>
          </button>
          <button type="button" onClick={() => printCV(cv.basics.fullName)} className="btn-ghost btn-sm" aria-label="Print CV">
            <Printer size={14} aria-hidden="true" /><span className="hidden lg:inline">Print CV</span>
          </button>
          <button type="button" onClick={pdf} className="btn-primary btn-sm">
            <Download size={14} aria-hidden="true" /> <span>Download PDF</span>
          </button>
        </div>
      </header>

      {/* mobile switch */}
      <div role="group" aria-label="Editor view" className="flex shrink-0 border-b border-white/10 bg-navy-900/80 lg:hidden">
        {[['edit', 'Edit', Pencil], ['preview', 'Preview', Eye]].map(([k, l, I]) => (
          <button
            key={k}
            type="button"
            onClick={() => setMobile(k)}
            aria-pressed={mobile === k}
            className={cn(
              'flex flex-1 items-center justify-center gap-1.5 py-3 text-sm font-semibold transition',
              mobile === k ? 'border-b-2 border-cyan text-cyan' : 'text-ink-secondary'
            )}
          >
            <I size={15} aria-hidden="true" />{l}
          </button>
        ))}
      </div>

      <div className="grid min-h-0 flex-1 lg:grid-cols-[minmax(400px,45%)_1fr]">
        {/* LEFT: controls */}
        <aside className={cn('min-h-0 flex-col border-r border-white/10 bg-navy-900/60 backdrop-blur-lg', mobile === 'edit' ? 'flex' : 'hidden lg:flex')}>
          <div role="group" aria-label="Editor sections" className="flex shrink-0 gap-1.5 border-b border-white/10 bg-navy-950/60 p-2.5">
            {TABS.map(([k, l, I]) => (
              <button
                key={k}
                type="button"
                onClick={() => setTab(k)}
                aria-pressed={tab === k}
                className={cn(
                  'flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-semibold transition sm:text-sm',
                  tab === k
                    ? 'bg-gradient-to-r from-electric to-violet text-white shadow-[0_8px_20px_-8px_rgba(37,99,255,0.75)]'
                    : 'text-ink-secondary hover:bg-white/5 hover:text-ink-primary'
                )}
              >
                <I size={15} aria-hidden="true" />{l}
              </button>
            ))}
          </div>
          <div className="flex-1 space-y-3 overflow-y-auto p-4">
            {tab === 'content' && (
              <>
                <Accordion
                  title="Professional Summary"
                  Icon={FileText}
                  open={openId === 'summary'}
                  complete={hasSectionData(cv, 'summary')}
                  onToggle={() => setOpenId(openId === 'summary' ? '' : 'summary')}
                >
                  <AIText
                    label="Summary"
                    kind="paragraph"
                    rows={5}
                    value={cv.summary}
                    onChange={(v) => updateCV((d) => { d.summary = v; })}
                    placeholder="Generate a tailored 3-5 line summary from your details."
                  />
                  <button type="button" onClick={genSummary} disabled={busy} className="btn-primary btn-sm mt-3">
                    <Sparkles size={14} aria-hidden="true" /> {busy ? 'Generating...' : 'Generate summary with AI'}
                  </button>
                </Accordion>
                {STEPS.map((st) => stepMeta(st, cv)).map(({ id: sid, title, Icon, Comp, validate }) => (
                  <Accordion
                    key={sid}
                    title={title}
                    Icon={Icon}
                    open={openId === sid}
                    complete={hasSectionData(cv, sid)}
                    onToggle={() => setOpenId(openId === sid ? '' : sid)}
                  >
                    <Comp cv={cv} updateCV={updateCV} errors={openId === sid ? validate(cv) : {}} />
                  </Accordion>
                ))}
              </>
            )}
            {tab === 'design' && <DesignPanel />}
            {tab === 'optimize' && <JobOptimizer />}
          </div>
        </aside>

        {/* RIGHT: live preview */}
        <section aria-label="CV preview" className={cn('min-h-0', mobile === 'preview' ? 'block' : 'hidden lg:block')}>
          <CVPreview />
        </section>
      </div>
    </div>
  );
}
