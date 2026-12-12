import { Trash2 } from 'lucide-react';

export default function EntryCard({ title, onRemove, children }) {
  return (
    <div className="glass-subcard transition duration-200 hover:border-electric/35">
      <div className="mb-3.5 flex items-center justify-between border-b border-white/10 pb-2.5">
        <h4 className="font-display text-sm font-bold text-ink-primary">{title}</h4>
        {onRemove && (
          <button
            type="button"
            onClick={onRemove}
            className="rounded-lg p-1.5 text-ink-secondary transition hover:bg-rose-500/15 hover:text-rose-400"
            aria-label="Remove"
          >
            <Trash2 size={15} />
          </button>
        )}
      </div>
      <div className="grid gap-3.5 sm:grid-cols-2">{children}</div>
    </div>
  );
}
