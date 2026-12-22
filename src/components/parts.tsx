import { useEffect, useId, useRef, type ReactNode } from 'react';
import { useApp } from '../context';
import { kcal, perMacro } from '../domain/nutrition';
import { COMPLEXITY, HEALTH, SPICE, type Complexity, type Health, type Spice } from '../domain/levels';
import { healthOf } from '../domain/health';
import { scoreOf } from '../domain/score';
import { MACROS, type Macros, type Meal } from '../domain/types';
import type { Key } from '../i18n';

const PATHS = {
  recipes: 'M3.5 11.5h17a8.5 8.5 0 0 1-5 7.75v.75h-7v-.75a8.5 8.5 0 0 1-5-7.75ZM9 8c0-1.75 1.5-1.75 1.5-3.5M13.5 8c0-1.75 1.5-1.75 1.5-3.5',
  saved: 'M6 4h12v16l-6-4.5L6 20Z',
  settings: 'M4 7h8M18 7h2M4 17h2M12 17h8M15 9.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM9 19.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z',
  hat: 'M7 14.5a4.2 4.2 0 1 1 1-8 4.3 4.3 0 0 1 8 0 4.2 4.2 0 1 1 1 8V19.5H7ZM7 16.8h10',
  chili: 'M15.5 7.5c2.2 0 3.7 1.7 3.4 4.2C18.300 17 12 20.500 4 19.500c5-1.300 7.300-4 8-8.200.4-2.400 1.600-3.800 3.500-3.800ZM15.500 7.500c0-1.800.8-3 2.500-3.500',
  broccoli: 'M9.8 13.200A3.300 3.300 0 0 1 4.300 9.600a3.200 3.200 0 0 1 2.500-4.900 3.800 3.800 0 0 1 6.200-1.200 3.600 3.600 0 0 1 5.200 2.500 3.200 3.200 0 0 1 .900 5.400 3.100 3.100 0 0 1-4.900 1.800v7.300h-4.400ZM9.800 13.200 7.500 11M14.200 13.200l2.300-2.200',
  clock: 'M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17ZM12 7.5V12l3 2',
  camera: 'M4 8h3.5L9 5.5h6L16.5 8H20v11H4ZM12 16.5a3.25 3.25 0 1 0 0-6.5 3.25 3.25 0 0 0 0 6.5Z',
  lock: 'M7 11V8.500a5 5 0 0 1 10 0V11M5.500 11h13v9h-13Z',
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
  label: string; value: T; options: { value: T; label: string; icon?: ReactNode }[]; onChange: (value: T) => void; hideLabel?: boolean;
}) {
  const name = useId();
  return (
    <fieldset className="segmented">
      <legend className={props.hideLabel ? 'sr' : undefined}>{props.label}</legend>
      <div>
        {props.options.map((o) => (
          <label key={o.value}>
            <input type="radio" name={name} checked={o.value === props.value} onChange={() => props.onChange(o.value)} />
            <span>{o.icon}{o.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

const PICTURE = { complexity: 'hat', spice: 'chili', health: 'broccoli' } as const;

/** A score as pictograms: filled up to the value, pale after it. */
export function Score({ kind, value, max }: { kind: keyof typeof PICTURE; value: number; max?: number }) {
  const { t } = useApp();
  return (
    <span className={`score ${kind}`} {...(max ? { role: 'img', 'aria-label': kind === 'health' ? `${t(kind)}: ${value}/${max}` : `${t(kind)}: ${t(`${kind}${value}` as Key)}` } : { 'aria-hidden': true })}>
      {Array.from({ length: max ?? value }, (_, n) => (
        <span key={n} className={n < value ? undefined : 'off'}><Icon name={PICTURE[kind]} filled={n < value} /></span>
      ))}
      {!max && !value && <span className="off"><Icon name={PICTURE[kind]} /></span>}
    </span>
  );
}

/** The controls for complexity, spiciness and health, used for the starting values and for the next meals. */
export function Levels(props: {
  complexity: Complexity; spice: Spice; health: Health;
  onComplexity: (value: Complexity) => void; onSpice: (value: Spice) => void; onHealth: (value: Health) => void;
}) {
  const { t } = useApp();
  return (
    <>
      <Segmented label={t('complexity')} value={String(props.complexity)} onChange={(v) => props.onComplexity(Number(v) as Complexity)}
        options={COMPLEXITY.map((n) => ({ value: String(n), label: t(`complexity${n}`), icon: <Score kind="complexity" value={n} /> }))} />
      <Segmented label={t('spice')} value={String(props.spice)} onChange={(v) => props.onSpice(Number(v) as Spice)}
        options={SPICE.map((n) => ({ value: String(n), label: t(`spice${n}`), icon: <Score kind="spice" value={n} /> }))} />
      <Segmented label={t('health')} value={String(props.health)} onChange={(v) => props.onHealth(Number(v) as Health)}
        options={HEALTH.map((n) => ({ value: String(n), label: t(`health${n}`), icon: <Score kind="health" value={n} /> }))} />
    </>
  );
}

/** What a meal scores on everything that can be chosen, as far as it is known. */
export function Scores({ meal }: { meal: Meal }) {
  const health = healthOf(meal.ingredients, meal.servings);
  return (
    <span className="scores">
      {meal.complexity && <Score kind="complexity" value={meal.complexity} max={3} />}
      {meal.complexity && <Score kind="spice" value={meal.spice ?? 0} max={3} />}
      {health !== null && <Score kind="health" value={health} max={3} />}
    </span>
  );
}

/** How close a meal is to what was asked. */
export function Match({ meal }: { meal: Meal }) {
  const { t } = useApp();
  const score = scoreOf(meal);
  return score === null ? null : <span className={`match${score >= 90 ? '' : score >= 70 ? ' fair' : ' far'}`}>{t('match', { x: score })}</span>;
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
