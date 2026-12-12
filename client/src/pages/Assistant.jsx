import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bot, Check, Copy, Loader2, Sparkles, Wand2 } from 'lucide-react';
import { AI_TOOLS } from '../components/AIText';
import { AssistantBot3D } from '../components/Visual3D';
import { useCV } from '../context/CVContext';
import { useToast } from '../context/ToastContext';
import { ai } from '../services/api';

const ACTIONS = AI_TOOLS.filter(([k]) => !['bullets', 'verbs'].includes(k));

export default function Assistant() {
  const { cvs, cv, activeId, selectCV, updateCV } = useCV();
  const toast = useToast();
  const nav = useNavigate();
  const [text, setText] = useState('');
  const [chat, setChat] = useState([]);
  const [busy, setBusy] = useState('');
  const [copiedIdx, setCopiedIdx] = useState(-1);

  const run = async (action, label) => {
    const input = text.trim() || cv?.summary;
    if (!input) return toast('Type some text, or choose a CV that has a summary.', 'info');
    setBusy(action);
    try {
      const r = await ai.improve({ text: input, action, context: { kind: 'paragraph' } });
      setChat((c) => [...c, { label, input, output: r.text, cvId: cv?.id }]);
      setText('');
    } catch (e) {
      toast(e.message, 'error');
    } finally {
      setBusy('');
    }
  };

  const copyOut = async (out, idx) => {
    try {
      await navigator.clipboard.writeText(out);
      setCopiedIdx(idx);
      setTimeout(() => setCopiedIdx(-1), 1800);
    } catch {
      toast('Could not copy to clipboard.', 'error');
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 lg:py-10">
      {/* Header + CV Picker */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-400/30 bg-violet/20 px-3 py-1 text-xs font-semibold text-violet-300">
            <Bot size={13} aria-hidden="true" /> AI Writing Workspace
          </span>
          <h1 className="mt-2.5 font-display text-2xl font-extrabold tracking-tight text-ink-primary sm:text-3xl">
            AI Resume Assistant
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Improve any resume paragraph or leave the box empty to polish your selected CV&apos;s summary.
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

      {!cvs.length && (
        <div className="glass-card flex flex-wrap items-center justify-between gap-3 py-4">
          <p className="text-sm text-ink-secondary">You can paste any resume text below, or create a CV to apply improvements directly.</p>
          <button type="button" className="btn-primary btn-sm" onClick={() => nav('/create')}>Create My CV</button>
        </div>
      )}

      <div className="grid items-start gap-6 lg:grid-cols-12">
        {/* Left AI Bot showcase & quick actions */}
        <aside className="glass-panel relative overflow-hidden rounded-3xl p-6 lg:col-span-4">
          <div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-electric/25 blur-3xl" />
          <div className="relative z-10 flex flex-col items-center text-center">
            <AssistantBot3D size="md" />
            <h2 className="mt-2 font-display text-lg font-bold text-ink-primary">Your AI Career Assistant</h2>
            <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
              Pick an enhancement mode to rewrite, tighten, or optimize your resume text for ATS clarity.
            </p>
          </div>

          <div className="relative z-10 mt-5 space-y-2">
            <p className="label">One-Click Actions</p>
            {ACTIONS.map(([k, l]) => (
              <button
                key={k}
                type="button"
                disabled={!!busy}
                onClick={() => run(k, l)}
                className="flex w-full items-center justify-between rounded-xl border border-white/10 bg-navy-950/65 px-3.5 py-2.5 text-left text-xs font-semibold text-ink-primary transition hover:border-cyan/45 hover:bg-electric/20 disabled:opacity-50"
              >
                <span className="flex items-center gap-2">
                  {busy === k ? <Loader2 size={14} className="animate-spin text-cyan" /> : <Wand2 size={14} className="text-cyan" />}
                  {l}
                </span>
                <span className="text-[11px] text-ink-muted">Run</span>
              </button>
            ))}
          </div>
        </aside>

        {/* Right Chat / Output + Input Panel */}
        <div className="space-y-4 lg:col-span-8">
          <div className="glass-panel min-h-[280px] space-y-4 rounded-3xl p-5 sm:p-6" aria-live="polite">
            {chat.length === 0 && !busy ? (
              <div className="flex min-h-[220px] flex-col items-center justify-center text-center">
                <Sparkles size={26} className="mb-3 text-cyan" aria-hidden="true" />
                <h3 className="font-display text-base font-bold text-ink-primary">Generated Suggestions Appear Here</h3>
                <p className="mt-1 max-w-md text-xs leading-relaxed text-ink-secondary">
                  {cv?.summary
                    ? 'Enter custom text below or leave it empty and click any action to polish your current CV summary.'
                    : 'Paste a summary or experience paragraph below and choose an AI action.'}
                </p>
              </div>
            ) : (
              chat.map((m, i) => (
                <div key={i} className="space-y-3 animate-pop">
                  <div className="ml-auto w-fit max-w-[88%] rounded-2xl rounded-tr-sm bg-gradient-to-r from-electric to-violet px-4 py-3 text-sm text-white shadow-[0_10px_24px_-8px_rgba(37,99,255,0.65)]">
                    <span className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-sky-100">{m.label}</span>
                    <p className="whitespace-pre-wrap text-white/95">{m.input}</p>
                  </div>
                  <div className="glass-subcard max-w-[92%] border-cyan/25">
                    <p className="whitespace-pre-wrap text-sm leading-relaxed text-ink-primary">{m.output}</p>
                    <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-white/10 pt-3">
                      <button
                        type="button"
                        className="btn-ghost btn-sm"
                        onClick={() => copyOut(m.output, i)}
                      >
                        {copiedIdx === i ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} />}
                        {copiedIdx === i ? 'Copied' : 'Copy'}
                      </button>
                      {cv && m.cvId === cv.id && (
                        <button
                          type="button"
                          className="btn-primary btn-sm"
                          onClick={() => {
                            updateCV((d) => { d.summary = m.output; });
                            toast('Summary updated');
                          }}
                        >
                          Use as my summary
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
            {busy && (
              <div className="glass-subcard max-w-[85%] space-y-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-cyan">
                  <Loader2 size={14} className="animate-spin" /> Polishing your resume text...
                </div>
                <div className="skeleton h-4 w-full" />
                <div className="skeleton h-4 w-4/5" />
              </div>
            )}
          </div>

          {/* Input panel */}
          <div className="glass-card space-y-3.5">
            <div className="flex items-center justify-between">
              <label htmlFor="assistant-input" className="label !mb-0">
                {busy ? 'Writing...' : 'Resume text to improve'}
              </label>
              {cv?.summary && !text.trim() && (
                <span className="text-[11px] text-cyan">Empty box uses &quot;{cv.title}&quot; summary</span>
              )}
            </div>
            <textarea
              id="assistant-input"
              className="input"
              rows={4}
              placeholder="Paste a summary, career objective, or bullet paragraph..."
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
            <div className="flex flex-wrap gap-2">
              {ACTIONS.map(([k, l]) => (
                <button
                  key={k}
                  type="button"
                  disabled={!!busy}
                  className="btn-primary btn-sm"
                  onClick={() => run(k, l)}
                >
                  {busy === k ? <Loader2 size={13} className="animate-spin" /> : <Sparkles size={13} />}
                  {l}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
