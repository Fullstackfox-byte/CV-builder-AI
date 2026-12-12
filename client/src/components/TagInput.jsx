import { useState } from 'react';
import { Plus, X } from 'lucide-react';

/** Type a skill and press Enter or comma. Pasting "a, b, c" adds all. Unlimited entries. */
export default function TagInput({ label, tags, onChange, placeholder, suggestions = [] }) {
  const [text, setText] = useState('');
  const add = (raw) => {
    const items = raw.split(/[,;\n]/).map((s) => s.trim()).filter(Boolean);
    const next = [...tags];
    items.forEach((i) => !next.some((t) => t.toLowerCase() === i.toLowerCase()) && next.push(i));
    onChange(next);
    setText('');
  };
  return (
    <div>
      <label className="label">{label}</label>
      <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-ink-secondary/20 bg-navy-950/75 p-2.5 transition focus-within:border-electric focus-within:ring-2 focus-within:ring-electric/25">
        {tags.map((t) => (
          <span
            key={t}
            className="inline-flex items-center gap-1.5 rounded-lg border border-cyan/30 bg-gradient-to-r from-electric/25 to-violet/25 px-2.5 py-1 text-xs font-semibold text-ink-primary"
          >
            {t}
            <button
              type="button"
              onClick={() => onChange(tags.filter((x) => x !== t))}
              className="text-ink-secondary transition hover:text-rose-400"
              aria-label={`Remove ${t}`}
            >
              <X size={12} />
            </button>
          </span>
        ))}
        <input
          value={text}
          placeholder={tags.length ? '' : placeholder}
          onChange={(e) => (/[,;]$/.test(e.target.value) ? add(e.target.value) : setText(e.target.value))}
          onKeyDown={(e) => {
            if (e.key === 'Enter') { e.preventDefault(); text.trim() && add(text); }
            if (e.key === 'Backspace' && !text && tags.length) onChange(tags.slice(0, -1));
          }}
          onBlur={() => text.trim() && add(text)}
          className="min-w-[140px] flex-1 bg-transparent px-1.5 py-1 text-sm text-ink-primary placeholder:text-ink-muted/70 outline-none"
        />
      </div>
      {suggestions.length > 0 && (
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {suggestions
            .filter((s) => !tags.some((t) => t.toLowerCase() === s.toLowerCase()))
            .map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => add(s)}
                className="chip hover:border-cyan/45 hover:bg-electric/20 hover:text-white"
              >
                <Plus size={11} className="text-cyan" /> {s}
              </button>
            ))}
        </div>
      )}
    </div>
  );
}
