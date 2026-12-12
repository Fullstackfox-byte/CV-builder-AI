import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, CheckCircle2, MessagesSquare, ShieldCheck, Sparkles } from 'lucide-react';
import Logo from '../components/Logo';
import ThemeToggle from '../components/ThemeToggle';
import Interview from '../components/Interview';
import { STEPS, stepMeta } from '../components/steps';
import { useCV } from '../context/CVContext';
import { cn } from '../utils/helpers';

export default function Wizard() {
  const { cv, createCV, updateCV, saveState } = useCV();
  const nav = useNavigate();
  const [showErrors, setShowErrors] = useState(false);

  // StrictMode runs effects twice in dev; the ref survives that, so only ONE blank CV is created.
  const created = useRef(false);
  useEffect(() => {
    if (cv || created.current) return;
    created.current = true;
    createCV('My CV');
  }, [cv, createCV]);
  if (!cv) return null;

  const step = cv.meta?.step ?? 0;
  const interview = step >= STEPS.length;
  const go = (n) => {
    updateCV((d) => { d.meta = { ...d.meta, step: n }; });
    setShowErrors(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const S = stepMeta(STEPS[Math.min(step, STEPS.length - 1)], cv);
  const errors = showErrors ? S.validate(cv) : {};

  const next = () => {
    if (Object.keys(S.validate(cv)).length) { setShowErrors(true); return; }
    go(step + 1);
  };

  const allSteps = [...STEPS.map((x) => stepMeta(x, cv)), { id: 'interview', title: 'AI Interview', Icon: MessagesSquare }];
  const pct = Math.round((Math.min(step, allSteps.length - 1) / (allSteps.length - 1)) * 100);

  return (
    <div className="min-h-[100dvh] bg-grid-pattern">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-navy-950/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
          <Logo />
          <div className="flex items-center gap-2.5 text-xs text-ink-secondary">
            <span className="hidden items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1 sm:inline-flex">
              <span className={`h-1.5 w-1.5 rounded-full ${saveState === 'saving' ? 'bg-amber-400 animate-pulse' : 'bg-emerald-400'}`} />
              {saveState === 'saving' ? 'Saving...' : 'All changes saved'}
            </span>
            <ThemeToggle compact />
            <button type="button" onClick={() => nav('/dashboard')} className="btn-ghost btn-sm">
              Save &amp; exit
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan/25 bg-cyan/10 px-3 py-1 text-[11px] font-semibold text-cyan">
              <Sparkles size={12} aria-hidden="true" /> Guided Resume Builder
            </span>
            <h1 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-ink-primary sm:text-3xl">
              Create Your Resume
            </h1>
            <p className="text-sm text-ink-secondary">
              Build an ATS-friendly CV step by step, tailored to your profession.
            </p>
          </div>
          <span className="text-xs font-semibold text-ink-secondary">
            {interview ? 'Final Step: AI Interview' : `Step ${step + 1} of ${STEPS.length}`}
          </span>
        </div>

        {/* 7-Step + AI Interview Stepper */}
        <div className="glass-panel mb-8 rounded-2xl p-4 sm:px-6 sm:py-5">
          <div className="relative">
            <div className="absolute left-4 right-4 top-4 hidden h-0.5 bg-white/10 sm:top-4.5 md:block">
              <div
                className="h-full rounded-full bg-gradient-to-r from-electric via-cyan to-violet transition-all duration-500"
                style={{ width: `${pct}%` }}
              />
            </div>
            <ol className="relative z-10 flex items-center justify-between gap-1 overflow-x-auto pb-1 md:overflow-visible md:pb-0">
              {allSteps.map((s, i) => {
                const done = i < step;
                const active = i === step;
                return (
                  <li key={s.id} className="flex min-w-[44px] flex-1 flex-col items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => done && go(i)}
                      disabled={i > step}
                      aria-label={s.title}
                      aria-current={active ? 'step' : undefined}
                      className={cn(
                        'grid h-9 w-9 place-items-center rounded-full border text-sm font-bold transition-all duration-200',
                        done
                          ? 'border-cyan/60 bg-gradient-to-br from-electric to-violet text-white shadow-[0_6px_18px_-4px_rgba(37,99,255,0.8)] hover:scale-105'
                          : active
                          ? 'border-cyan bg-navy-800 text-cyan ring-4 ring-electric/30 shadow-[0_0_20px_rgba(0,217,255,0.45)]'
                          : 'border-white/15 bg-navy-900/90 text-ink-muted'
                      )}
                    >
                      {done ? <Check size={15} aria-hidden="true" /> : <s.Icon size={15} aria-hidden="true" />}
                    </button>
                    <span
                      className={cn(
                        'hidden text-center text-[11px] font-semibold md:block',
                        active ? 'text-cyan' : done ? 'text-ink-primary' : 'text-ink-muted'
                      )}
                    >
                      {s.title}
                    </span>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>

        {/* Main form / interview container */}
        <div className="grid gap-6 lg:grid-cols-12">
          <div className={cn('glass-panel animate-fadeUp rounded-3xl p-6 sm:p-8', step === 0 ? 'lg:col-span-8' : 'lg:col-span-12')} key={step}>
            {interview ? (
              <Interview onDone={() => nav(`/editor/${cv.id}`)} />
            ) : (
              <>
                <div className="mb-6 border-b border-white/10 pb-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-cyan">
                    Step {step + 1} of {STEPS.length}
                  </p>
                  <h2 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-ink-primary">{S.title}</h2>
                  <p className="mt-0.5 text-sm text-ink-secondary">{S.desc}</p>
                </div>

                <S.Comp cv={cv} updateCV={updateCV} errors={errors} />

                {showErrors && Object.keys(errors).length > 0 && (
                  <p role="alert" className="mt-5 rounded-xl border border-rose-400/35 bg-rose-500/15 px-4 py-2.5 text-sm text-rose-200">
                    Please fix the highlighted fields to continue.
                  </p>
                )}

                <div className="mt-8 flex items-center justify-between border-t border-white/10 pt-5">
                  <button type="button" onClick={() => go(step - 1)} disabled={step === 0} className="btn-ghost">
                    <ArrowLeft size={16} aria-hidden="true" /> Back
                  </button>
                  <button type="button" onClick={next} className="btn-primary">
                    {step === STEPS.length - 1 ? 'Start AI Interview' : 'Continue'} <ArrowRight size={16} aria-hidden="true" />
                  </button>
                </div>
              </>
            )}
          </div>

          {step === 0 && (
            <aside className="glass-panel hidden flex-col justify-between rounded-3xl p-6 lg:col-span-4 lg:flex">
              <div>
                <div className="mb-4 grid h-12 w-12 place-items-center rounded-2xl border border-cyan/30 bg-gradient-to-br from-electric/30 to-violet/30 text-cyan shadow-[0_10px_25px_-6px_rgba(37,99,255,0.6)]">
                  <Sparkles size={22} aria-hidden="true" />
                </div>
                <h3 className="font-display text-lg font-bold text-ink-primary">AI-Powered Resume Builder</h3>
                <p className="mt-1.5 text-sm text-ink-secondary">
                  Selecting your field tailors section titles, placeholders, skill suggestions, and default template automatically.
                </p>
                <ul className="mt-5 space-y-2.5 text-xs text-ink-secondary">
                  <li className="flex items-center gap-2"><CheckCircle2 size={14} className="shrink-0 text-cyan" /> Role-specific CV structure</li>
                  <li className="flex items-center gap-2"><CheckCircle2 size={14} className="shrink-0 text-cyan" /> AI bullet &amp; summary generation</li>
                  <li className="flex items-center gap-2"><CheckCircle2 size={14} className="shrink-0 text-cyan" /> Clean, ATS-parseable typography</li>
                </ul>
              </div>
              <div className="mt-6 rounded-2xl border border-white/10 bg-navy-950/60 p-3.5 text-xs text-ink-muted">
                Tip: You can customize the template, font size, spacing, and section order anytime in the Editor.
              </div>
            </aside>
          )}
        </div>

        {interview && (
          <div className="mt-4 text-center">
            <button type="button" onClick={() => go(STEPS.length - 1)} className="text-sm font-medium text-ink-secondary hover:text-cyan">
              Back to achievements
            </button>
          </div>
        )}
        <p className="mt-6 flex items-center justify-center gap-1.5 text-xs text-ink-muted">
          <ShieldCheck size={13} className="text-cyan" aria-hidden="true" /> Your information is used only to build your CV.
        </p>
      </div>
    </div>
  );
}
