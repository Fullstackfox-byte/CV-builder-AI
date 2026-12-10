import { useState } from 'react';
import { Loader2, Plus, Target, Check, X, AlertTriangle, ArrowRightLeft, RefreshCw } from 'lucide-react';
import ScoreRing from './ScoreRing';
import { TextArea, TextInput } from './Field';
import { ai } from '../services/api';
import { useCV } from '../context/CVContext';
import { useToast } from '../context/ToastContext';

const GRADE_STYLE = {
  Excellent: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Good: 'bg-sky-50 text-sky-700 border-sky-200',
  Fair: 'bg-amber-50 text-amber-700 border-amber-200',
  Low: 'bg-rose-50 text-rose-700 border-rose-200',
};
const barColor = (r) => (r >= 0.75 ? 'bg-emerald-500' : r >= 0.5 ? 'bg-amber-500' : 'bg-rose-500');

function Chips({ title, items, tone, onAdd, hint }) {
  if (!items?.length) return null;
  const styles = {
    ok: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    miss: 'border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100',
    nice: 'border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100',
    soft: 'border-sky-200 bg-sky-50 text-sky-700 hover:bg-sky-100',
  };
  return (
    <div>
      <h4 className="label">{title}</h4>
      <div className="flex flex-wrap gap-1.5">
        {items.map((k) => (onAdd
          ? <button key={k} onClick={() => onAdd(k)} className={`chip ${styles[tone]}`}><Plus size={12} />{k}</button>
          : <span key={k} className={`chip ${styles[tone]}`}><Check size={12} />{k}</span>))}
      </div>
      {hint && <p className="mt-1.5 text-xs text-slate-400">{hint}</p>}
    </div>
  );
}

export default function JobOptimizer() {
  const { cv, updateCV } = useCV();
  const toast = useToast();
  const [role, setRole] = useState(cv.optimization?.targetRole || cv.career.targetRole || '');
  const [jd, setJd] = useState(cv.optimization?.jd || '');
  const [res, setRes] = useState(cv.optimization?.result || null);
  const [busy, setBusy] = useState(false);

  // The CV was edited after the last analysis -> the score is old.
  const stale = !!(res && cv.optimization?.at && cv.updatedAt && cv.updatedAt - cv.optimization.at > 3000);

  const run = async () => {
    if (jd.trim().length < 40) return toast('Paste the full job description (at least a few lines).', 'info');
    setBusy(true);
    try {
      const r = await ai.optimize(cv, role, jd);
      setRes(r);
      updateCV((d) => { d.optimization = { targetRole: role, jd, result: r, at: Date.now() }; });
    } catch (e) { toast(e.message, 'error'); } finally { setBusy(false); }
  };

  // Title-case soft skills for the CV ("problem solving" -> "Problem Solving").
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
  const useSummary = () => { updateCV((d) => { d.summary = res.summary; if (role) d.career.targetRole = role; }); toast('Job-specific summary applied to your CV.'); };

  const kw = res?.keywords;
  const failed = (res?.checks || []).filter((c) => !c.ok);
  const passed = (res?.checks || []).filter((c) => c.ok);

  return (
    <div className="space-y-4">
      <TextInput label="Target Job" value={role} onChange={setRole} placeholder="Frontend Developer" />
      <TextArea label="Job Description" rows={7} value={jd} onChange={setJd} placeholder="Paste the full job description here (requirements + responsibilities)..." />
      <button onClick={run} disabled={busy} className="btn-primary w-full">
        {busy ? <Loader2 size={16} className="animate-spin" /> : res ? <RefreshCw size={16} /> : <Target size={16} />}
        {busy ? 'Analyzing...' : res ? 'Re-analyze' : 'Optimize for Job'}
      </button>

      {res && (
        <div className="space-y-4 animate-pop">
          {stale && (
            <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
              <AlertTriangle size={14} className="mt-0.5 shrink-0" /> You edited the CV after this analysis. Click Re-analyze for a fresh score.
            </div>
          )}

          {/* Score */}
          <div className="card flex items-center gap-4">
            <ScoreRing score={res.score} />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-bold">{res.score == null ? 'Not enough keywords' : 'ATS Match Score (estimate)'}</span>
                {res.grade && <span className={`chip ${GRADE_STYLE[res.grade]}`}>{res.grade}</span>}
              </div>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">{res.note}</p>
              {res.source && <p className="mt-1 text-[11px] text-slate-400">{res.source === 'ai' ? 'Skills read + summary written by AI, score calculated by rules' : 'Built-in engine (AI not used)'}</p>}
            </div>
          </div>

          {res.knockout && (
            <div className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">
              <AlertTriangle size={14} className="mt-0.5 shrink-0" /> Less than half of the required skills are on your CV. Many ATS filters would reject it before a human sees it, so the score is capped at 55.
            </div>
          )}

          {/* How the score was made */}
          {res.breakdown?.length > 0 && (
            <div className="card space-y-2.5">
              <h4 className="label">How this score was calculated</h4>
              {res.breakdown.map((r) => (
                <div key={r.key || r.label}>
                  <div className="flex justify-between text-xs font-semibold">
                    <span>{r.label}</span><span>{r.got}/{r.max}</span>
                  </div>
                  <div className="mt-1 h-1.5 rounded bg-slate-200">
                    <div className={`h-1.5 rounded ${barColor(r.got / r.max)}`} style={{ width: `${Math.max(2, (r.got / r.max) * 100)}%`, transition: 'width .6s ease' }} />
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-400">{r.detail}</p>
                </div>
              ))}
            </div>
          )}

          {/* Keywords */}
          <Chips title="Required skills you have" items={kw?.required?.matched} tone="ok" />
          <Chips title="Required skills missing" items={kw?.required?.missing} tone="miss" onAdd={(k) => addSkill(k, 'technical')} hint="Most important. Click to add to technical skills - only skills you really have." />
          <Chips title="Other skills you have" items={kw?.preferred?.matched} tone="ok" />
          <Chips title="Other / nice-to-have skills missing" items={kw?.preferred?.missing} tone="nice" onAdd={(k) => addSkill(k, 'technical')} />
          {!kw && <Chips title="Missing keywords" items={res.missing} tone="nice" onAdd={(k) => addSkill(k, 'technical')} />}

          {kw?.partial?.length > 0 && (
            <div>
              <h4 className="label">Close match (half marks)</h4>
              <ul className="space-y-1 text-xs text-slate-600">
                {kw.partial.map((p) => (
                  <li key={p.need} className="flex items-center gap-1.5"><ArrowRightLeft size={12} className="text-amber-500" />Job asks <b>{p.need}</b>, you have <b>{p.have}</b></li>
                ))}
              </ul>
            </div>
          )}
          {kw?.implied?.length > 0 && (
            <p className="text-[11px] text-slate-400">Counted automatically: {kw.implied.map((p) => `${p.need} (from ${p.have})`).join(', ')}</p>
          )}

          <Chips title="Soft skills the job asks for" items={res.missingSoft} tone="soft" onAdd={(k) => addSkill(k, 'soft')} hint="Click to add. Recruiters trust them more when a bullet shows them in action." />

          {/* Checks */}
          {res.checks?.length > 0 && (
            <div className="card space-y-1.5">
              <h4 className="label">CV checks ({passed.length}/{res.checks.length} passed)</h4>
              {failed.map((c) => (
                <div key={c.label} className="text-xs">
                  <div className="flex items-start gap-1.5 font-semibold text-rose-700"><X size={13} className="mt-0.5 shrink-0" />{c.label} <span className="font-normal text-slate-400">(-{c.pts})</span></div>
                  {c.tip && <p className="ml-5 text-slate-500">{c.tip}</p>}
                </div>
              ))}
              {passed.map((c) => (
                <div key={c.label} className="flex items-start gap-1.5 text-xs text-emerald-700"><Check size={13} className="mt-0.5 shrink-0" />{c.label}</div>
              ))}
            </div>
          )}

          {/* Suggestions */}
          {res.suggestions?.length > 0 && (
            <div>
              <h4 className="label">What to fix first</h4>
              <ol className="list-decimal space-y-1 pl-5 text-sm text-slate-600">{res.suggestions.map((s, i) => <li key={i}>{s}</li>)}</ol>
            </div>
          )}

          <div className="card !bg-brand-50/50">
            <h4 className="label text-brand-700">Job-specific summary</h4>
            <p className="text-sm leading-relaxed">{res.summary}</p>
            <button onClick={useSummary} className="btn-primary btn-sm mt-3">Use this summary</button>
          </div>
        </div>
      )}
    </div>
  );
}