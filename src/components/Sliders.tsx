import { useState } from 'react';
import { useApp } from '../context';
import { DEFAULT_RANGES } from '../domain/defaults';
import { convertBasis, high, isAny, isNarrow, kcalRange, low, mainSources, perMacro, scaleEnd, withWidth } from '../domain/nutrition';
import { MACROS, type Basis, type Ingredient, type Macro, type Range, type Ranges } from '../domain/types';
import type { Complexity, Health, Spice } from '../domain/levels';
import { inLang, rangeText } from '../i18n';
import { Counter, Levels, Ring, Score, Section, Segmented } from './parts';
import { RangeSlider } from './RangeSlider';

/** Widths to pick by tapping, in steps of 5 g. */
const WIDTHS = [1, 2, 4, 6];
const ANY = 'any';

export function Sliders(props: {
  ranges: Ranges;
  floor: Record<Macro, number>;
  ingredients: Ingredient[];
  basis: Basis;
  servings: number;
  complexity: Complexity;
  spice: Spice;
  health: Health;
  open: boolean;
  /** Shows how to widen a range, until someone has done it. */
  tip: boolean;
  onToggle: () => void;
  onRange: (macro: Macro, range: Range) => void;
  onBasis: (basis: Basis) => void;
  onServings: (servings: number) => void;
  onComplexity: (value: Complexity) => void;
  onSpice: (value: Spice) => void;
  onHealth: (value: Health) => void;
}) {
  const { t, lang } = useApp();
  const { ranges, floor, basis, servings } = props;
  const [choosing, setChoosing] = useState<Macro | null>(null);
  const [from, to] = kcalRange(ranges);
  const usual = basis === 'recipe' ? convertBasis(DEFAULT_RANGES, 'recipe', servings) : DEFAULT_RANGES;
  // Without a maximum there is no middle, so the ring shows a usual amount.
  const middle = perMacro((m) => (ranges[m].to === null
    ? Math.max(low(ranges[m]), low(usual[m])) : (low(ranges[m]) + high(ranges[m])) / 2));

  const setWidth = (m: Macro, width: number | null) =>
    props.onRange(m, withWidth(isAny(ranges[m]) ? usual[m] : ranges[m], width, floor[m]));
  const widthOf = (range: Range) => (range.to === null ? (isAny(range) ? ANY : '') : String(range.to - range.from));

  return (
    <Section title={t('sliders')} open={props.open} onToggle={props.onToggle}>
      <div className="energy">
        <Ring macros={middle} />
        <p><strong>{to === Infinity ? `${from}+` : `${from}–${to}`}</strong><span>{t('kcal')} {t(basis === 'serving' ? 'perServingShort' : 'perRecipeShort')}</span></p>
      </div>
      {!props.open ? (
        <>
          <dl className="values">
            {MACROS.map((m) => <div key={m} className={m}><dt>{t(m)}</dt><dd>{rangeText(ranges[m], t)}</dd></div>)}
          </dl>
          <p className="scores"><Score kind="complexity" value={props.complexity} max={3} /><Score kind="spice" value={props.spice} max={3} /><Score kind="health" value={props.health} max={3} /></p>
        </>
      ) : (
        <>
          {MACROS.map((m) => (
            <div className={`slider ${m}`} key={m}>
              <div className="slider-head">
                <span>{t(m)}</span>
                <button type="button" aria-expanded={choosing === m} aria-controls={`width-${m}`} aria-label={`${t(m)}: ${rangeText(ranges[m], t)}. ${t('width')}`}
                  onClick={() => setChoosing(choosing === m ? null : m)}><b>{rangeText(ranges[m], t)}</b></button>
              </div>
              <RangeSlider id={`slider-${m}`} label={t(m)} range={ranges[m]} floor={floor[m]}
                floorText={floor[m] ? t('floorNote', { x: floor[m] * 5, names: mainSources(props.ingredients, m).map((i) => inLang(i.name, lang)).join(` ${t('and')} `) }) : null}
                end={scaleEnd(m, basis, servings, floor[m], ranges[m])}
                onChange={(range) => props.onRange(m, range)} onHold={() => setChoosing(m)} />
              <div id={`width-${m}`} hidden={choosing !== m} className="widths">
                {choosing === m && (
                  <Segmented hideLabel label={`${t(m)}: ${t('width')}`} value={widthOf(ranges[m])}
                    onChange={(value) => setWidth(m, value === ANY ? null : Number(value))}
                    options={[...WIDTHS.map((w) => ({ value: String(w), label: `${w * 5} g` })), { value: ANY, label: t('anyAmount') }]} />
                )}
              </div>
            </div>
          ))}
          {props.tip && MACROS.every((m) => isNarrow(ranges[m])) && <p className="footnote floor-note">{t('widthTip')}</p>}
          <Segmented hideLabel label={t('per')} value={basis} onChange={props.onBasis}
            options={[{ value: 'serving', label: t('perServing') }, { value: 'recipe', label: t('perRecipe') }]} />
          <Counter label={t('servings')} value={servings} min={1} max={8} onChange={props.onServings} />
          <Levels complexity={props.complexity} spice={props.spice} health={props.health} onComplexity={props.onComplexity} onSpice={props.onSpice} onHealth={props.onHealth} />
        </>
      )}
    </Section>
  );
}
