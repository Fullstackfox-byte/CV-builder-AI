import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, ShieldCheck, Sparkles, X } from 'lucide-react';
import CVDocument from '../components/CVDocument';
import { ResumeHero3D } from '../components/Visual3D';
import { sampleCV } from '../utils/sampleCV';

export default function Landing() {
  const nav = useNavigate();
  const [example, setExample] = useState(false);

  return (
    <div className="relative flex h-full items-center overflow-hidden">
      {/* Hero section */}
      <section className="relative mx-auto grid w-full max-w-6xl items-center gap-10 px-4 py-8 sm:px-6 lg:grid-cols-2 lg:gap-12 lg:py-0">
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
