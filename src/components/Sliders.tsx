import type { CSSProperties } from 'react';
import { useApp } from '../context';
import { high, kcalRange, low, perMacro, scaleTop } from '../domain/nutrition';
import { MACROS, type Basis, type Macro, type Ranges } from '../domain/types';
import { Counter, Ring, Section, Segmented } from './parts';

export function Sliders(props: {
  ranges: Ranges;
  floor: Ranges;
  basis: Basis;
  servings: number;
  open: boolean;
  onToggle: () => void;
  onRange: (macro: Macro, value: number) => void;
  onBasis: (basis: Basis) => void;
  onServings: (servings: number) => void;
}) {
  const { t } = useApp();
  const { ranges, floor, basis, servings } = props;
  const [from, to] = kcalRange(ranges);
  const text = (m: Macro) => `${low(ranges[m])}–${high(ranges[m])} g`;
  const middle = perMacro((m) => (low(ranges[m]) + high(ranges[m])) / 2);
  const energy = (
    <div className="energy">
      <Ring macros={middle} />
      <p><strong>{from}–{to}</strong><span>{t('kcal')} {t(basis === 'serving' ? 'perServingShort' : 'perRecipeShort')}</span></p>
    </div>
  );

  return (
    <Section title={t('sliders')} open={props.open} onToggle={props.onToggle}>
      {energy}
      {!props.open ? (
        <dl className="values">
          {MACROS.map((m) => <div key={m} className={m}><dt>{t(m)}</dt><dd>{text(m)}</dd></div>)}
        </dl>
      ) : (
        <>
          {MACROS.map((m) => {
            const top = Math.max(scaleTop(m, basis, servings, floor[m]), ranges[m]);
            return (
              <div className={`slider ${m}`} key={m}>
                <label htmlFor={`slider-${m}`}><span>{t(m)}</span><strong>{text(m)}</strong></label>
                <input id={`slider-${m}`} type="range" min="0" max={top} step="1" value={ranges[m]} aria-valuetext={text(m)}
                  style={{ '--value': `${(ranges[m] / top) * 100}%`, '--floor': `${(floor[m] / top) * 100}%` } as CSSProperties}
                  onChange={(e) => props.onRange(m, Number(e.target.value))} />
              </div>
            );
          })}
          {MACROS.some((m) => floor[m] > 0) && <p className="footnote floor-note">{t('floorNote')}</p>}
          <Segmented hideLabel label={t('per')} value={basis} onChange={props.onBasis}
            options={[{ value: 'serving', label: t('perServing') }, { value: 'recipe', label: t('perRecipe') }]} />
          <Counter label={t('servings')} value={servings} min={1} max={8} onChange={props.onServings} />
        </>
      )}
    </Section>
  );
}
