import { useState } from 'react';
import {
  AlertTriangle,
  ArrowRightLeft,
  Building2,
  Check,
  ExternalLink,
  FileText,
  Globe,
  Loader2,
  MapPin,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Target,
  X,
} from 'lucide-react';
import ScoreRing from './ScoreRing';
import { TextArea, TextInput } from './Field';
import { ai } from '../services/api';
import { useCV } from '../context/CVContext';
import { useToast } from '../context/ToastContext';
import { cn } from '../utils/helpers';

const GRADE_STYLE = {
  Excellent: 'border-emerald-400/40 bg-emerald-500/15 text-emerald-300',
  Good: 'border-cyan/40 bg-cyan/15 text-cyan',
  Fair: 'border-amber-400/40 bg-amber-500/15 text-amber-300',
  Low: 'border-rose-400/40 bg-rose-500/15 text-rose-300',
};
const barColor = (r) =>
  r >= 0.75
    ? 'bg-gradient-to-r from-cyan to-emerald-400'
    : r >= 0.5
    ? 'bg-gradient-to-r from-amber-400 to-orange-400'
    : 'bg-gradient-to-r from-rose-500 to-pink-500';

function Chips({ title, items, tone, onAdd, hint }) {
  if (!items?.length) return null;
  const styles = {
    ok: 'border-emerald-400/35 bg-emerald-500/15 text-emerald-200',
    miss: 'border-rose-400/40 bg-rose-500/15 text-rose-200 hover:bg-rose-500/25',
    nice: 'border-amber-400/35 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25',
    soft: 'border-cyan/35 bg-cyan/15 text-cyan hover:bg-cyan/25',
  };
  return (
    <div className="glass-subcard space-y-2.5">
      <h4 className="label !mb-0">{title}</h4>
      <div className="flex flex-wrap gap-1.5">
        {items.map((k) =>
          onAdd ? (
            <button key={k} type="button" onClick={() => onAdd(k)} className={`chip ${styles[tone]}`}>
              <Plus size={12} />
              {k}
            </button>
          ) : (
            <span key={k} className={`chip ${styles[tone]}`}>
              <Check size={12} />
              {k}
            </span>
          )
        )}
      </div>
      {hint && <p className="text-xs text-ink-muted">{hint}</p>}
    </div>
  );
}

export default function JobOptimizer({ wide = false }) {
  const { cv, updateCV } = useCV();
  const toast = useToast();
  const [mode, setMode] = useState(cv.optimization?.mode || 'jd');
  const [role, setRole] = useState(cv.optimization?.targetRole || cv.career.targetRole || '');
  const [jd, setJd] = useState(cv.optimization?.jd || '');
  const [companyName, setCompanyName] = useState(cv.optimization?.companyName || '');
  const [companyInfo, setCompanyInfo] = useState(cv.optimization?.companyMatch || null);
  const [notFoundInfo, setNotFoundInfo] = useState(null);
  const [res, setRes] = useState(cv.optimization?.result || null);
  const [busy, setBusy] = useState(false);

  const stale = !!(res && cv.optimization?.at && cv.updatedAt && cv.updatedAt - cv.optimization.at > 3000);

  const runJD = async () => {
    if (jd.trim().length < 40) return toast('Paste the full job description (at least a few lines).', 'info');
    setBusy(true);
    setNotFoundInfo(null);
    try {
      const r = await ai.optimize(cv, role, jd);
      setRes(r);
      setCompanyInfo(null);
      updateCV((d) => {
        d.optimization = { mode: 'jd', targetRole: role, jd, result: r, at: Date.now() };
      });
    } catch (e) {
      toast(e.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  const runCompany = async (jobId) => {
    if (companyName.trim().length < 2) return toast('Enter a company name first.', 'info');
    if (role.trim().length < 2) return toast('Enter the role you are applying for.', 'info');
    setBusy(true);
    setNotFoundInfo(null);
    try {
      const r = await ai.companyMatch(cv, companyName.trim(), role.trim(), typeof jobId === 'string' ? jobId : undefined);
      if (!r.found) {
        setNotFoundInfo(r.companyMatch);
        setCompanyInfo(null);
        setRes(null);
        return;
      }
      setCompanyInfo(r.companyMatch);
      setRes(r);
      updateCV((d) => {
        d.optimization = {
          mode: 'company',
          targetRole: role.trim(),
          companyName: companyName.trim(),
          companyMatch: r.companyMatch,
          jd,
          result: r,
          at: Date.now(),
        };
      });
    } catch (e) {
      toast(e.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  const pretty = (s) => s.replace(/(^|\s)([a-z])/g, (m, sp, c) => sp + c.toUpperCase());

  const addSkill = (s, kind = 'technical') => {
    const label = kind === 'soft' ? pretty(s) : s;
    updateCV((d) => {
      d.skills = d.skills || {};
      const list = (d.skills[kind] = d.skills[kind] || []);
      if (!list.some((x) => x.toLowerCase() === label.toLowerCase())) list.push(label);
    });
    const drop = (a) => (a || []).filter((x) => x !== s);
    setRes((r) => ({
      ...r,
      missing: drop(r.missing),
      missingSoft: drop(r.missingSoft),
      keywords: r.keywords && {
        ...r.keywords,
        required: { ...r.keywords.required, missing: drop(r.keywords.required?.missing) },
        preferred: { ...r.keywords.preferred, missing: drop(r.keywords.preferred?.missing) },
      },
    }));
    toast(`"${label}" added to your ${kind} skills. Also mention it in a bullet, then re-analyze.`, 'info');
  };

  const useSummary = () => {
    updateCV((d) => {
      d.summary = res.summary;
      if (role) d.career.targetRole = role;
    });
    toast('Job-specific summary applied to your CV.');
  };

  const kw = res?.keywords;
  const failed = (res?.checks || []).filter((c) => !c.ok);
  const passed = (res?.checks || []).filter((c) => c.ok);

  const inputSection = (
    <div className="glass-card space-y-4">
      {/* Mode switcher */}
      <div role="tablist" aria-label="ATS analysis mode" className="grid grid-cols-2 gap-1.5 rounded-xl border border-white/10 bg-navy-950/70 p-1">
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'jd'}
          onClick={() => { setMode('jd'); setNotFoundInfo(null); }}
          className={cn(
            'flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition',
            mode === 'jd'
              ? 'bg-gradient-to-r from-electric to-violet text-white shadow'
              : 'text-ink-secondary hover:text-ink-primary'
          )}
        >
          <FileText size={14} aria-hidden="true" /> Paste Job Description
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'company'}
          onClick={() => setMode('company')}
          className={cn(
            'flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition',
            mode === 'company'
              ? 'bg-gradient-to-r from-electric to-violet text-white shadow'
              : 'text-ink-secondary hover:text-ink-primary'
          )}
        >
          <Building2 size={14} aria-hidden="true" /> Company Match
        </button>
      </div>

      {mode === 'jd' ? (
        <>
          <div>
            <h2 className="font-display text-base font-bold text-ink-primary">Job Description Input</h2>
            <p className="text-xs text-ink-secondary">Paste the target role and full job posting to run keyword matching.</p>
          </div>
          <TextInput label="Target Job" value={role} onChange={setRole} placeholder="Frontend Developer" />
          <TextArea
            label="Job Description"
            rows={wide ? 9 : 6}
            value={jd}
            onChange={setJd}
            placeholder="Paste the full job description here (requirements + responsibilities)..."
          />
          <button type="button" onClick={runJD} disabled={busy} className="btn-primary w-full">
            {busy ? <Loader2 size={16} className="animate-spin" /> : res && !companyInfo ? <RefreshCw size={16} /> : <Target size={16} />}
            {busy ? 'Analyzing...' : res && !companyInfo ? 'Re-analyze ATS Match' : 'Analyze ATS Score'}
          </button>
        </>
      ) : (
        <>
          <div>
            <h2 className="font-display text-base font-bold text-ink-primary">Live Company ATS Match</h2>
            <p className="text-xs text-ink-secondary">
              Enter a company name and role. We search live public job boards for real open requirements and score your CV against them.
            </p>
          </div>
          <TextInput
            label="Company Name *"
            value={companyName}
            onChange={setCompanyName}
            placeholder="Enter company name (e.g. Google, Amazon, Stripe)"
          />
          <TextInput
            label="Role Applying For *"
            value={role}
            onChange={setRole}
            placeholder="e.g. Data Analytics, Frontend Developer"
          />
          <button type="button" onClick={() => runCompany()} disabled={busy} className="btn-primary w-full">
            {busy ? <Loader2 size={16} className="animate-spin" /> : <Search size={16} />}
            {busy ? 'Searching live company roles...' : 'Find Role & Calculate ATS'}
          </button>
          <p className="text-[11px] leading-relaxed text-ink-muted">
            Searches official company career portals &amp; live ATS job boards for real open requirements. Never invents fake criteria.
          </p>
        </>
      )}
    </div>
  );

  const resultSection = busy && !res ? (
    <div className="glass-card space-y-4">
      <div className="flex items-center gap-4">
        <div className="skeleton h-32 w-32 rounded-full" />
        <div className="flex-1 space-y-2.5">
          <div className="skeleton h-5 w-44" />
          <div className="skeleton h-4 w-full" />
          <div className="skeleton h-4 w-3/4" />
        </div>
      </div>
      <div className="skeleton h-28 w-full" />
      <div className="skeleton h-24 w-full" />
    </div>
  ) : notFoundInfo ? (
    <div className="glass-card space-y-4 animate-pop">
      <div className="flex items-start gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-amber-400/35 bg-amber-500/15 text-amber-300">
          <Globe size={18} />
        </span>
        <div>
          <h3 className="font-display text-base font-bold text-ink-primary">
            No live public posting found for &quot;{notFoundInfo.companyName}&quot;
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
            We checked {notFoundInfo.searchedSources?.join(', ')} and did not invent any fake requirements. Many large companies host jobs on private career portals.
          </p>
        </div>
      </div>
      <div className="glass-subcard text-xs text-ink-secondary">
        Copy the job description from <b>{notFoundInfo.companyName}</b>&apos;s official careers page or LinkedIn and paste it directly to get an exact High-Level ATS score.
      </div>
      <button
        type="button"
        onClick={() => { setMode('jd'); setNotFoundInfo(null); }}
        className="btn-primary btn-sm"
      >
        <FileText size={14} /> Switch to Paste Job Description
      </button>
    </div>
  ) : res ? (
    <div className="space-y-4 animate-pop">
      {companyInfo?.matchedJob && (
        <div className="glass-card border-cyan/30 space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                <Globe size={11} /> Live via {companyInfo.provider}
              </span>
              <h3 className="mt-2 font-display text-base font-bold text-ink-primary">
                {companyInfo.matchedJob.title}
              </h3>
              <p className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-ink-secondary">
                <span className="font-semibold text-ink-primary">{companyInfo.companyName}</span>
                {companyInfo.matchedJob.department && <span>· {companyInfo.matchedJob.department}</span>}
                {companyInfo.matchedJob.location && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin size={11} /> {companyInfo.matchedJob.location}
                  </span>
                )}
              </p>
            </div>
            {companyInfo.matchedJob.url && (
              <a
                href={companyInfo.matchedJob.url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-ghost btn-sm shrink-0"
              >
                Official Posting <ExternalLink size={12} />
              </a>
            )}
          </div>

          {companyInfo.matchedJob.descriptionExcerpt && (
            <p className="rounded-xl border border-white/10 bg-navy-950/60 p-3 text-xs leading-relaxed text-ink-secondary">
              {companyInfo.matchedJob.descriptionExcerpt}
            </p>
          )}

          {companyInfo.otherJobs?.length > 0 && (
            <div>
              <p className="label !mb-1.5">Other open roles at {companyInfo.companyName} ({companyInfo.totalOpenRolesFound} found)</p>
              <div className="flex flex-wrap gap-1.5">
                {companyInfo.otherJobs.map((j) => (
                  <button
                    key={j.id}
                    type="button"
                    disabled={busy}
                    onClick={() => runCompany(j.id)}
                    className="chip hover:border-cyan/45 hover:bg-electric/20 hover:text-white disabled:opacity-50"
                  >
                    {j.title}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {stale && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-amber-400/35 bg-amber-500/15 p-3.5 text-xs text-amber-200">
          <AlertTriangle size={15} className="mt-0.5 shrink-0 text-amber-300" />
          <span>You edited the CV after this analysis. Click Re-analyze for a fresh score.</span>
        </div>
      )}

      {/* Score summary card */}
      <div className="glass-card relative overflow-hidden">
        <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-cyan/15 blur-3xl" />
        <div className="relative z-10 flex flex-col items-center gap-5 sm:flex-row">
          <ScoreRing score={res.score} size={wide ? 142 : 120} label="ATS Score" />
          <div className="min-w-0 flex-1 text-center sm:text-left">
            <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
              <span className="font-display text-base font-bold text-ink-primary">
                {res.score == null ? 'Not enough keywords' : companyInfo ? `${companyInfo.companyName} ATS Match` : 'ATS Match Score (estimate)'}
              </span>
              {res.grade && <span className={`chip font-bold ${GRADE_STYLE[res.grade]}`}>{res.grade}</span>}
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">{res.note}</p>
            {res.source && (
              <p className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[11px] text-ink-muted">
                <Sparkles size={11} className="text-cyan" />
                {res.source === 'ai'
                  ? 'Skills read + summary written by AI, score calculated by rules'
                  : 'Built-in multi-factor ATS engine'}
              </p>
            )}
          </div>
        </div>
      </div>

      {res.knockout && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-rose-400/35 bg-rose-500/15 p-3.5 text-xs text-rose-200">
          <AlertTriangle size={15} className="mt-0.5 shrink-0 text-rose-300" />
          <span>
            Less than half of the required skills are on your CV. Many ATS filters would reject it before a human sees it, so the score is capped at 55.
          </span>
        </div>
      )}

      {/* Score breakdown */}
      {res.breakdown?.length > 0 && (
        <div className="glass-card space-y-3">
          <h3 className="label !mb-0">Score Breakdown</h3>
          {res.breakdown.map((r) => (
            <div key={r.key || r.label}>
              <div className="flex justify-between text-xs font-semibold text-ink-primary">
                <span>{r.label}</span>
                <span className="tabular-nums text-cyan">{r.got}/{r.max}</span>
              </div>
              <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-white/10">
                <div
                  className={`h-full rounded-full ${barColor(r.got / r.max)}`}
                  style={{ width: `${Math.max(4, (r.got / r.max) * 100)}%`, transition: 'width .65s cubic-bezier(.22,1,.36,1)' }}
                />
              </div>
              <p className="mt-1 text-[11px] text-ink-muted">{r.detail}</p>
            </div>
          ))}
        </div>
      )}

      {/* Keywords */}
      <div className="grid gap-3">
        <Chips title="Required skills you have" items={kw?.required?.matched} tone="ok" />
        <Chips
          title="Required skills missing"
          items={kw?.required?.missing}
          tone="miss"
          onAdd={(k) => addSkill(k, 'technical')}
          hint="Most important. Click to add to technical skills - only skills you really have."
        />
        <Chips title="Other skills you have" items={kw?.preferred?.matched} tone="ok" />
        <Chips
          title="Other / nice-to-have skills missing"
          items={kw?.preferred?.missing}
          tone="nice"
          onAdd={(k) => addSkill(k, 'technical')}
        />
        {!kw && <Chips title="Missing keywords" items={res.missing} tone="nice" onAdd={(k) => addSkill(k, 'technical')} />}
      </div>

      {kw?.partial?.length > 0 && (
        <div className="glass-subcard">
          <h4 className="label">Close match (half marks)</h4>
          <ul className="space-y-1.5 text-xs text-ink-secondary">
            {kw.partial.map((p) => (
              <li key={p.need} className="flex items-center gap-2">
                <ArrowRightLeft size={13} className="shrink-0 text-amber-400" />
                <span>Job asks <b className="text-ink-primary">{p.need}</b>, you have <b className="text-ink-primary">{p.have}</b></span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {kw?.implied?.length > 0 && (
        <p className="text-xs text-ink-muted">
          Counted automatically: {kw.implied.map((p) => `${p.need} (from ${p.have})`).join(', ')}
        </p>
      )}

      <Chips
        title="Soft skills the job asks for"
        items={res.missingSoft}
        tone="soft"
        onAdd={(k) => addSkill(k, 'soft')}
        hint="Click to add. Recruiters trust them more when a bullet shows them in action."
      />

      {/* Checks */}
      {res.checks?.length > 0 && (
        <div className="glass-card space-y-2">
          <h3 className="label">CV checks ({passed.length}/{res.checks.length} passed)</h3>
          {failed.map((c) => (
            <div key={c.label} className="rounded-xl border border-rose-400/20 bg-rose-500/10 p-2.5 text-xs">
              <div className="flex items-start gap-1.5 font-semibold text-rose-300">
                <X size={13} className="mt-0.5 shrink-0" />
                <span>{c.label} <span className="font-normal text-ink-muted">(-{c.pts})</span></span>
              </div>
              {c.tip && <p className="ml-5 mt-1 text-ink-secondary">{c.tip}</p>}
            </div>
          ))}
          {passed.map((c) => (
            <div key={c.label} className="flex items-start gap-2 text-xs text-emerald-300">
              <Check size={13} className="mt-0.5 shrink-0" />
              <span>{c.label}</span>
            </div>
          ))}
        </div>
      )}

      {/* Recommendations */}
      {res.suggestions?.length > 0 && (
        <div className="glass-card">
          <h3 className="label">What to fix first</h3>
          <ol className="list-decimal space-y-1.5 pl-5 text-sm text-ink-secondary">
            {res.suggestions.map((s, i) => <li key={i}>{s}</li>)}
          </ol>
        </div>
      )}

      {/* Job-specific summary */}
      <div className="glass-card border-cyan/30 bg-gradient-to-br from-electric/15 to-violet/15">
        <h3 className="label text-cyan">Job-specific summary</h3>
        <p className="text-sm leading-relaxed text-ink-primary">{res.summary}</p>
        <button type="button" onClick={useSummary} className="btn-primary btn-sm mt-3.5">
          Use this summary
        </button>
      </div>
    </div>
  ) : wide ? (
    <div className="glass-card flex h-full min-h-[340px] flex-col items-center justify-center p-8 text-center">
      <ScoreRing score={null} size={136} />
      <h3 className="mt-4 font-display text-lg font-bold text-ink-primary">Ready to Analyze</h3>
      <p className="mt-1.5 max-w-sm text-sm text-ink-secondary">
        {mode === 'company'
          ? 'Enter a company name and target role on the left to fetch real open requirements and score your CV.'
          : 'Paste a job description on the left and run the analyzer to view your keyword match score, missing skills, and tailored recommendations.'}
      </p>
    </div>
  ) : null;

  if (wide) {
    return (
      <div className="grid items-start gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5">{inputSection}</div>
        <div className="lg:col-span-7">{resultSection}</div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {inputSection}
      {resultSection}
    </div>
  );
}
