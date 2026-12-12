import { Link } from 'react-router-dom';
import { ArrowLeft, Lock, ServerCog, ShieldCheck } from 'lucide-react';

const POINTS = [
  [
    ShieldCheck,
    'Used only for your CV',
    'The information you enter is used solely to generate, edit and export your CV. It is never sold or used for advertising.',
  ],
  [
    Lock,
    'Private by default',
    'We do not expose your personal information unnecessarily. Your profile photo is stored only in your CV and is never sent to the AI service.',
  ],
  [
    ServerCog,
    'Keys stay on the server',
    'AI provider API keys live in server-side environment variables. They are never included in the browser code.',
  ],
];

export default function Privacy() {
  return (
    <div className="mx-auto max-w-3xl space-y-8 px-4 py-12 sm:px-6 lg:py-16">
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan/25 bg-cyan/10 px-3 py-1 text-xs font-semibold text-cyan">
          <ShieldCheck size={13} aria-hidden="true" /> Data Protection
        </span>
        <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-ink-primary">
          Privacy Notice
        </h1>
        <p className="mt-1.5 text-sm text-ink-secondary">
          Plain-language summary of how ATSResumeIQ handles your resume data.
        </p>
      </div>

      <div className="space-y-4">
        {POINTS.map(([Icon, t, d]) => (
          <div key={t} className="glass-card flex items-start gap-4">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-cyan/25 bg-gradient-to-br from-electric/25 to-violet/25 text-cyan">
              <Icon size={20} aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-display text-base font-bold text-ink-primary">{t}</h2>
              <p className="mt-1 text-sm leading-relaxed text-ink-secondary">{d}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="glass-card space-y-3 text-sm leading-relaxed text-ink-secondary">
        <p>
          <b className="text-ink-primary">Auto-save:</b> your progress is saved in this browser (local storage) so an accidental refresh does not lose your work. When the optional database is connected, drafts are also stored under a random anonymous ID.
        </p>
        <p>
          <b className="text-ink-primary">AI processing:</b> when you use AI tools, the text of your CV (without the photo) is sent to the server and, if an AI provider is configured, to that provider to generate suggestions.
        </p>
        <p>
          <b className="text-ink-primary">Your control:</b> you can delete any CV from the dashboard at any time.
        </p>
      </div>

      <Link to="/" className="btn-primary inline-flex">
        <ArrowLeft size={16} aria-hidden="true" /> Back to home
      </Link>
    </div>
  );
}
