import { useState } from 'react';
import { BookOpen, Briefcase, Check, Cpu, HeartPulse, Loader2, Scale, Sparkles, Stethoscope, Wand2 } from 'lucide-react';
import { TextInput } from '../Field';
import AIText from '../AIText';
import { PROFESSIONS, STATUSES, applyProfession, profileOf } from '../../utils/defaultCV';
import { cn } from '../../utils/helpers';
import { ai } from '../../services/api';
import { useToast } from '../../context/ToastContext';

const ICONS = {
  engineering: Cpu,
  doctor: Stethoscope,
  nurse: HeartPulse,
  lawyer: Scale,
  teacher: BookOpen,
  business: Briefcase,
  other: Sparkles,
};

export default function StepCareer({ cv, updateCV, errors = {} }) {
  const c = cv.career;
  const p = profileOf(cv);
  const [busy, setBusy] = useState(false);
  const toast = useToast();
  const set = (k) => (v) => updateCV((d) => { d.career[k] = v; });
  const generate = async () => {
    setBusy(true);
    try {
      set('objective')((await ai.objective(cv)).objective);
    } catch (e) {
      toast(e.message, 'error');
    } finally {
      setBusy(false);
    }
  };
  const choose = (key) => updateCV((d) => {
    applyProfession(d, key);
    const [only] = d.projects;
    if (key !== 'engineering' && d.projects.length === 1 && !only.name && !only.built && !only.problem && !only.features && !only.tech) d.projects = [];
  });

  return (
    <div className="space-y-6">
      <div>
        <label className="label">Your profession *</label>
        <div className="grid gap-3 sm:grid-cols-2">
          {Object.values(PROFESSIONS).map((x) => {
            const I = ICONS[x.key];
            const on = c.profession === x.key;
            return (
              <button
                key={x.key}
                type="button"
                onClick={() => !on && choose(x.key)}
                className={cn(
                  'group relative flex items-start gap-3.5 rounded-2xl border p-4 text-left transition-all duration-200',
                  on
                    ? 'border-violet/50 bg-gradient-to-br from-violet/15 to-electric/15 shadow-[0_12px_28px_-10px_rgba(109,40,217,0.35)] ring-1 ring-violet/35 dark:border-cyan/60 dark:from-electric/25 dark:to-violet/25 dark:shadow-[0_12px_28px_-10px_rgba(37,99,255,0.65)] dark:ring-cyan/40'
                    : 'border-white/10 bg-navy-950/60 hover:-translate-y-0.5 hover:border-electric/45 hover:bg-navy-800/80'
                )}
              >
                {on && (
                  <span className="absolute right-3 top-3 grid h-5 w-5 place-items-center rounded-full bg-gradient-to-br from-electric to-violet text-white shadow">
                    <Check size={12} aria-hidden="true" />
                  </span>
                )}
                <span
                  className={cn(
                    'grid h-11 w-11 shrink-0 place-items-center rounded-xl border transition',
                    on
                      ? 'border-white/25 bg-gradient-to-br from-electric to-violet text-white shadow-lg'
                      : 'border-white/10 bg-white/5 text-cyan group-hover:border-cyan/35'
                  )}
                >
                  <I size={20} aria-hidden="true" />
                </span>
                <span className="pr-5">
                  <span className="block font-display text-sm font-bold text-ink-primary">{x.label}</span>
                  <span className="mt-0.5 block text-xs leading-relaxed text-ink-secondary">{x.blurb}</span>
                </span>
              </button>
            );
          })}
        </div>
        {errors.profession && <p className="mt-1.5 text-xs font-medium text-rose-400">{errors.profession}</p>}
        <p className="mt-2.5 text-xs text-ink-muted">
          Changing the profession later resets the template and section order to that profession&apos;s default. You can adjust them anytime in the Design tab.
        </p>
      </div>

      {c.profession && (
        <>
          <div>
            <label className="label">Current status *</label>
            <div className="flex flex-wrap gap-2">
              {STATUSES.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => set('status')(s)}
                  className={cn(
                    'rounded-xl border px-3.5 py-2 text-sm font-medium transition',
                    c.status === s
                      ? 'border-cyan/60 bg-gradient-to-r from-electric to-violet text-white shadow-[0_8px_20px_-6px_rgba(37,99,255,0.7)]'
                      : 'border-white/15 bg-navy-950/60 text-ink-secondary hover:border-electric/45 hover:text-ink-primary'
                  )}
                >
                  {p.statuses[s]}
                </button>
              ))}
            </div>
            {errors.status && <p className="mt-1.5 text-xs font-medium text-rose-400">{errors.status}</p>}
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <TextInput label="Target Job Role *" value={c.targetRole} onChange={set('targetRole')} error={errors.targetRole} placeholder={p.career.rolePh} />
            <TextInput label="Industry / Setting" value={c.industry} onChange={set('industry')} placeholder={p.career.industryPh} />
            <TextInput label="Years of Experience" type="number" min="0" value={c.years} onChange={set('years')} error={errors.years} placeholder="0" />
          </div>

          {p.license && (
            <div>
              <TextInput label={`${p.license.label} (optional)`} value={cv.basics.license || ''} onChange={(v) => updateCV((d) => { d.basics.license = v; })} placeholder={p.license.ph} />
              <p className="mt-1.5 text-xs text-ink-muted">Shown under your name on the CV. It is never sent to the AI.</p>
            </div>
          )}

          <div>
            <AIText
              label="Career Objective"
              kind="paragraph"
              rows={3}
              value={c.objective}
              onChange={set('objective')}
              placeholder="Not sure what to write? Let AI draft it for you."
              hint="Optional - your CV uses a professional summary generated from all your details."
            />
            <button type="button" onClick={generate} disabled={busy} className="btn-ghost btn-sm mt-2.5 border-cyan/30 text-cyan">
              {busy ? <Loader2 size={14} className="animate-spin" /> : <Wand2 size={14} />} Generate with AI
            </button>
          </div>
        </>
      )}
    </div>
  );
}
