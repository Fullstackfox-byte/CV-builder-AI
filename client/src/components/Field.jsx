import { cloneElement, isValidElement, useId } from 'react';
import { cn } from '../utils/helpers';

export function Field({ label, error, hint, children, className }) {
  const autoId = useId();
  const note = error || hint;
  const noteId = `${autoId}-note`;
  const linkable = isValidElement(children) && typeof children.type === 'string';
  const controlId = linkable ? children.props.id || autoId : undefined;

  const control = linkable
    ? cloneElement(children, {
        id: controlId,
        'aria-invalid': error ? true : undefined,
        'aria-describedby': note ? noteId : undefined,
      })
    : children;

  return (
    <div className={className}>
      {label && <label htmlFor={controlId} className="label">{label}</label>}
      {control}
      {error ? (
        <p id={noteId} role="alert" className="mt-1.5 text-xs font-medium text-rose-400">{error}</p>
      ) : hint ? (
        <p id={noteId} className="mt-1.5 text-xs text-ink-muted">{hint}</p>
      ) : null}
    </div>
  );
}

export const TextInput = ({ label, error, hint, value, onChange, className, ...p }) => (
  <Field label={label} error={error} hint={hint} className={className}>
    <input className={cn('input', error && 'input-error')} value={value ?? ''} onChange={(e) => onChange(e.target.value)} {...p} />
  </Field>
);

export const TextArea = ({ label, error, hint, value, onChange, className, rows = 3, ...p }) => (
  <Field label={label} error={error} hint={hint} className={className}>
    <textarea rows={rows} className={cn('input resize-y', error && 'input-error')} value={value ?? ''} onChange={(e) => onChange(e.target.value)} {...p} />
  </Field>
);

export const SelectInput = ({ label, error, value, onChange, options, className }) => (
  <Field label={label} error={error} className={className}>
    <select className={cn('input', error && 'input-error')} value={value} onChange={(e) => onChange(e.target.value)}>
      {options.map((o) => <option key={o} value={o}>{o}</option>)}
    </select>
  </Field>
);
