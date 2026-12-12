import { useNavigate } from 'react-router-dom';
import { Gauge } from 'lucide-react';
import JobOptimizer from '../components/JobOptimizer';
import { useCV } from '../context/CVContext';

export default function Analyzer() {
  const { cvs, cv, activeId, selectCV } = useCV();
  const nav = useNavigate();

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 lg:py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan/25 bg-cyan/10 px-3 py-1 text-xs font-semibold text-cyan">
            <Gauge size={13} aria-hidden="true" /> Keyword &amp; Readiness Engine
          </span>
          <h1 className="mt-2.5 font-display text-2xl font-extrabold tracking-tight text-ink-primary sm:text-3xl">
            ATS Resume Analyzer
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-ink-secondary">
            Compare your CV against a pasted job description or search live open roles by company name. Scores use a multi-factor keyword &amp; evidence rubric, not a hiring prediction.
          </p>
        </div>

        {cvs.length > 0 && (
          <label className="block w-full sm:w-64">
            <span className="label">Selected CV</span>
            <select className="input" value={activeId || ''} onChange={(e) => selectCV(e.target.value)}>
              <option value="" disabled>Choose a CV</option>
              {cvs.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
            </select>
          </label>
        )}
      </div>

      {!cvs.length ? (
        <div className="glass-card py-12 text-center">
          <p className="font-display text-lg font-bold text-ink-primary">You have no CV yet</p>
          <p className="mt-1 text-sm text-ink-secondary">Create a CV first to analyze it against any job description.</p>
          <button type="button" className="btn-primary mt-5" onClick={() => nav('/create')}>
            Create My CV
          </button>
        </div>
      ) : (
        cv && <JobOptimizer key={cv.id} wide />
      )}
    </div>
  );
}
