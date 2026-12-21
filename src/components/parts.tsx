import { useEffect, useId, useRef, type ReactNode } from 'react';
import { useApp } from '../context';

const PATHS = {
  recipes: 'M4 11h16a8 8 0 0 1-5 7.4V20H9v-1.6A8 8 0 0 1 4 11ZM8 7.5c0-1.5 1.5-1.5 1.5-3M13 7.5c0-1.5 1.5-1.5 1.5-3',
  saved: 'M6 4h12v16l-6-4.5L6 20Z',
  settings: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 4.5v5M9 14.5v5',
  camera: 'M4 8h3.5L9 5.5h6L16.5 8H20v11H4ZM12 16.5a3.25 3.25 0 1 0 0-6.5 3.25 3.25 0 0 0 0 6.5Z',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  chevron: 'm6 9 6 6 6-6',
  check: 'm5 12.5 4.5 4.5L19 7.5',
  close: 'm6 6 12 12M18 6 6 18',
};

export const Icon = ({ name, filled }: { name: keyof typeof PATHS; filled?: boolean }) => (
  <svg className="icon" viewBox="0 0 24 24" aria-hidden="true" fill={filled ? 'currentColor' : 'none'}
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d={PATHS[name]} />
  </svg>
);

export function Section(props: { title: string; count?: number; open: boolean; onToggle: () => void; children: ReactNode }) {
  const id = useId();
  return (
    <section className="section">
      <h2>
        <button type="button" className="section-title" aria-expanded={props.open} aria-controls={id} onClick={props.onToggle}>
          <span>{props.title}{props.count ? <small> {props.count}</small> : null}</span>
          <Icon name="chevron" />
        </button>
      </h2>
      <div id={id}>{props.children}</div>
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

export function Sheet(props: { title: string; onClose: () => void; children: ReactNode }) {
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
          <h2 id={titleId}>{props.title}</h2>
          <button type="button" className="icon-button" aria-label={t('close')} onClick={props.onClose}><Icon name="close" /></button>
        </header>
        {props.children}
      </div>
    </dialog>
  );
}
