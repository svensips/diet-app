import { useEffect, useId, useRef, type ReactNode } from 'react';
import { useApp } from '../context';
import { kcal, perMacro } from '../domain/nutrition';
import { MACROS, type Macros } from '../domain/types';

const PATHS = {
  recipes: 'M3.5 11.5h17a8.5 8.5 0 0 1-5 7.75v.75h-7v-.75a8.5 8.5 0 0 1-5-7.75ZM9 8c0-1.75 1.5-1.75 1.5-3.5M13.5 8c0-1.75 1.5-1.75 1.5-3.5',
  saved: 'M6 4h12v16l-6-4.5L6 20Z',
  settings: 'M4 7h8M18 7h2M4 17h2M12 17h8M15 9.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM9 19.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z',
  clock: 'M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17ZM12 7.5V12l3 2',
  camera: 'M4 8h3.5L9 5.5h6L16.5 8H20v11H4ZM12 16.5a3.25 3.25 0 1 0 0-6.5 3.25 3.25 0 0 0 0 6.5Z',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  chevron: 'm6 9 6 6 6-6',
  check: 'm5 12.5 4.5 4.5L19 7.5',
  close: 'm6 6 12 12M18 6 6 18',
};

export const Icon = ({ name, filled }: { name: keyof typeof PATHS; filled?: boolean }) => (
  <svg className="icon" viewBox="0 0 24 24" aria-hidden="true" fill={filled ? 'currentColor' : 'none'}
    stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={PATHS[name]} />
  </svg>
);

/** A ring that shows how much of the calories comes from carbs, fat and protein. */
export function Ring({ macros, children }: { macros: Macros; children?: ReactNode }) {
  const total = kcal(macros) || 1;
  const share = perMacro((m) => (kcal({ carbs: 0, fat: 0, protein: 0, [m]: macros[m] }) / total) * 100);
  let start = 0;
  return (
    <span className="ring">
      <svg viewBox="0 0 44 44" aria-hidden="true">
        {MACROS.map((m) => {
          const from = start;
          start += share[m];
          return share[m] > 4 && (
            <circle key={m} className={m} cx="22" cy="22" r="19" pathLength="100"
              strokeDasharray={`${share[m] - 4} 100`} strokeDashoffset={-from - 2} />
          );
        })}
      </svg>
      {children && <span>{children}</span>}
    </span>
  );
}

export function Section(props: { title: string; count?: number; open: boolean; onToggle: () => void; plain?: boolean; children: ReactNode }) {
  const id = useId();
  return (
    <section className="section">
      <h2>
        <button type="button" className="section-title" aria-expanded={props.open} aria-controls={id} onClick={props.onToggle}>
          <span>{props.title}{props.count ? <small> {props.count}</small> : null}</span>
          <Icon name="chevron" />
        </button>
      </h2>
      <div id={id} className={props.plain ? 'stack' : 'card'}>{props.children}</div>
    </section>
  );
}

export function Segmented<T extends string>(props: {
  label: string; value: T; options: { value: T; label: string }[]; onChange: (value: T) => void; hideLabel?: boolean;
}) {
  const name = useId();
  return (
    <fieldset className="segmented">
      <legend className={props.hideLabel ? 'sr' : undefined}>{props.label}</legend>
      <div>
        {props.options.map((o) => (
          <label key={o.value}>
            <input type="radio" name={name} checked={o.value === props.value} onChange={() => props.onChange(o.value)} />
            <span>{o.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function Counter(props: { label: string; value: number; min: number; max: number; onChange: (value: number) => void }) {
  const { t } = useApp();
  return (
    <div className="row" role="group" aria-label={props.label}>
      <span>{props.label}</span>
      <span className="counter">
        <button type="button" aria-label={t('fewer')} disabled={props.value <= props.min} onClick={() => props.onChange(props.value - 1)}><Icon name="minus" /></button>
        <output aria-live="polite">{props.value}</output>
        <button type="button" aria-label={t('more')} disabled={props.value >= props.max} onClick={() => props.onChange(props.value + 1)}><Icon name="plus" /></button>
      </span>
    </div>
  );
}

export function Sheet(props: {
  title: string;
  onClose: () => void;
  /** The confirm button at the top right, which sends the form with this id. */
  action?: { label: string; form: string; disabled?: boolean; busy?: boolean };
  children: ReactNode;
}) {
  const { t } = useApp();
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const dialog = ref.current!;
    if (!dialog.open) dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog ref={ref} className="sheet" aria-labelledby={titleId}
      onCancel={(e) => { e.preventDefault(); props.onClose(); }}
      onClick={(e) => { if (e.target === ref.current) props.onClose(); }}>
      <div className="sheet-body">
        <header>
          <button type="button" className="icon-button" aria-label={t('close')} onClick={props.onClose}><Icon name="close" /></button>
          <h2 id={titleId}>{props.title}</h2>
          {props.action && (
            <button type="submit" form={props.action.form} className="button primary" disabled={props.action.disabled || props.action.busy} aria-busy={props.action.busy}>
              {props.action.busy ? <span className="spinner" /> : null}{props.action.label}
            </button>
          )}
        </header>
        {props.children}
      </div>
    </dialog>
  );
}
