import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, ShieldCheck, Sparkles, X, Zap } from 'lucide-react';
import CVDocument from '../components/CVDocument';
import { sampleCV } from '../utils/sampleCV';

export default function Landing() {
  const nav = useNavigate();
  const [example, setExample] = useState(false);

  return (
    <div className="h-full">
      {/* Hero - fills the screen under the header, nothing below it */}
      <section className="relative h-full overflow-hidden bg-gradient-to-b from-brand-50 via-white to-white">
        <div className="pointer-events-none absolute -top-32 left-1/2 h-96 w-[60rem] -translate-x-1/2 rounded-full bg-brand-200/40 blur-3xl" />
        <div className="relative mx-auto grid h-full max-w-6xl items-center gap-12 px-4 py-6 lg:grid-cols-2">
          <div className="animate-fadeUp">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-200 bg-white px-3 py-1 text-xs font-semibold text-brand-700 shadow-sm">
              <Zap size={13} /> Your AI career assistant
            </span>
            <h1 className="mt-5 text-4xl font-extrabold leading-[1.1] tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
              Build a Professional CV{' '}
              <span className="bg-gradient-to-r from-brand-600 to-violet-500 bg-clip-text text-transparent">with AI</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg text-slate-600">
              Tell us about yourself. We'll turn your experience, skills and achievements into a professional CV.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <button onClick={() => nav('/create')} className="btn-primary px-6 py-3 text-base">
                Create My CV <ArrowRight size={18} />
              </button>
              <button onClick={() => setExample(true)} className="btn-ghost px-6 py-3 text-base">See Example CV</button>
            </div>
            <p className="mt-4 flex items-center gap-1.5 text-xs text-slate-500">
              <ShieldCheck size={14} className="text-emerald-500" /> Free to use. Your data stays private.
            </p>
          </div>

          <div className="relative hidden animate-float lg:block">
            <div className="mx-auto w-[340px] rotate-2 overflow-hidden rounded-xl bg-white shadow-2xl ring-1 ring-slate-200">
              <div style={{ zoom: 0.42 }}><CVDocument cv={sampleCV} /></div>
            </div>
            <div className="absolute -left-2 top-10 rounded-xl bg-white px-3 py-2 text-xs font-semibold shadow-lg ring-1 ring-slate-100">
              <span className="text-emerald-600">ATS Match 87%</span>
            </div>
            <div className="absolute -right-2 bottom-16 flex items-center gap-1.5 rounded-xl bg-white px-3 py-2 text-xs font-semibold shadow-lg ring-1 ring-slate-100">
              <Sparkles size={13} className="text-brand-600" /> AI-written bullets
            </div>
          </div>
        </div>
      </section>

      {example && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-auto bg-slate-900/70 p-4 backdrop-blur-sm" onClick={() => setExample(false)}>
          <div className="relative my-6 animate-pop" onClick={(e) => e.stopPropagation()}>
            <button onClick={() => setExample(false)} className="absolute -top-3 -right-3 z-10 grid h-9 w-9 place-items-center rounded-full bg-white shadow-lg" aria-label="Close">
              <X size={18} />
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