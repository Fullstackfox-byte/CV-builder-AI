import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { cn } from '../utils/helpers';

export default function ThemeToggle({ compact = false, className = '' }) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      title={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition-all duration-200 active:scale-[.97]',
        isDark
          ? 'border-white/15 bg-white/5 text-ink-primary hover:border-cyan/45 hover:bg-electric/20'
          : 'border-indigo-200/90 bg-white/85 text-slate-700 shadow-sm hover:border-electric/45 hover:bg-indigo-50/80',
        compact && 'px-2.5 py-2',
        className
      )}
    >
      {isDark ? (
        <>
          <Sun size={15} className="text-amber-300" aria-hidden="true" />
          {!compact && <span>Light</span>}
        </>
      ) : (
        <>
          <Moon size={15} className="text-electric" aria-hidden="true" />
          {!compact && <span>Dark</span>}
        </>
      )}
    </button>
  );
}
