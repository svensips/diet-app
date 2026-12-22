import { useState, type CSSProperties } from 'react';
import { useApp } from '../context';
import { kcal, perMacro } from '../domain/nutrition';
import { MACROS, type Ingredient, type Macro } from '../domain/types';
import { inLang, type Key } from '../i18n';
import { MAX_PHOTOS } from '../planning/schemas';
import type { PhotoResult, Planner } from '../services/planner';
import { FoodField, KindField, newId, useFood } from './IngredientSheet';
import { Counter, Icon, Sheet } from './parts';

/** Accepts a decimal comma. */
const toNumber = (text: string) => Number(text.trim().replace(',', '.') || 0);

export function PhotoSheet(props: {
  planner: Planner;
  images: string[];
  /** Small copy that is stored with the ingredient. */
  thumb: string;
  result: PhotoResult;
  /** Why an extra photo did not work. */
  error?: Key | undefined;
  onMore: (file: File) => void;
  onAskClaude: () => void;
  onSave: (item: Ingredient) => void;
  onClose: () => void;
}) {
  const { t, lang } = useApp();
  const { result } = props;
  const food = useFood(props.planner, { name: inLang(result.name, lang), info: result, kind: result.kind });
  /** False after another name was typed: the values from the photo belong to the old one. */
  const fromPhoto = food.info === result;
  const [weight, setWeight] = useState(String(result.packageGrams));
  /** Null once the weight was typed. */
  const [count, setCount] = useState(result.pieces?.count ?? null);
  /** Null until the slider is moved: the whole package, also when its weight is corrected. */
  const [use, setUse] = useState<number | null>(null);
  const [values, setValues] = useState(() => perMacro((m) => String(Math.round(result.per100[m] * 10) / 10).replace('.', lang === 'nl' ? ',' : '.')));
  const [changed, setChanged] = useState(false);
  const max = Math.max(0, Math.min(5000, Math.round(Number(weight)) || 0));
  const amount = Math.min(use ?? max, max);
  const step = max > 200 ? 5 : 1;

  const per100 = perMacro((m) => toNumber(values[m]));
  const possible = MACROS.every((m) => per100[m] >= 0) && MACROS.reduce((sum, m) => sum + per100[m], 0) <= 101;
  const typed = Number(weight) !== result.packageGrams && count === null;
  const source = result.byModel && count === null ? t('weightUsual') : count !== null ? t('weightFromCount', { n: count, x: result.pieces!.grams })
    : result.weightFrom === 'label' ? t('weightFromLabel')
      : result.weightFrom === 'scale' ? t('weightFromScale')
        : result.reference ? t('weightFromReference', { x: result.reference }) : `${t('weightFromEstimate')} ${t('weightTip')}`;
  const labelMissing = result.packaged && (result.nutritionFrom === 'typical' || result.weightFrom === 'estimate');

  return (
    <Sheet title={t('addIngredient')} onClose={props.onClose}
      action={{ form: 'photo-form', label: t('add'), busy: food.busy, disabled: amount < 1 || (fromPhoto && !possible) }}>
      <form id="photo-form" onSubmit={async (e) => {
        e.preventDefault();
        if (amount < 1) return;
        const info = await food.resolve();
        if (!info) return;
        props.onSave({
          id: newId(), name: info.name, per100: fromPhoto && changed ? per100 : info.per100, kind: info.kind, wanted: true, grams: amount, thumb: props.thumb,
        });
      }}>
        <div className="photos">
          {props.images.map((image, n) => <img key={n} className="photo" src={image} alt={n ? '' : food.name} />)}
        </div>
        {props.images.length < MAX_PHOTOS && (
          <label className={`button photo-more${labelMissing ? ' tinted' : ''}`}>
            <Icon name="camera" />{t(labelMissing ? 'labelPhoto' : 'morePhoto')}
            <input id="photo-more" className="sr" type="file" accept="image/*" onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = '';
              if (file) props.onMore(file);
            }} />
          </label>
        )}
        {result.canAskClaude && (
          <button type="button" className="button photo-more" onClick={props.onAskClaude}>{t('askClaude')}</button>
        )}
        {result.byModel && <p className="footnote">{t(result.canAskClaude ? 'byModelOrClaude' : 'byModel')}</p>}
        {props.error && <p className="error" role="alert">{t(props.error)}</p>}
        <div className="card list"><FoodField planner={props.planner} value={food.name} onChange={food.change} /></div>
        {food.error && <p className="error" role="alert">{t(food.error)}</p>}
        {food.showKind && <KindField kind={food.kind} wanted onChange={food.chooseKind} />}
        <div className="card use">
          <label htmlFor="photo-use">{t('useAmount')} <strong>{amount} g</strong></label>
          <div className="use-row">
            <span>0</span>
            <input id="photo-use" type="range" min="0" max={max} step={step} value={amount}
              style={{ '--value': `${max ? (amount / max) * 100 : 0}%` } as CSSProperties}
              aria-valuetext={`${amount} g`} onChange={(e) => {
                const next = Number(e.target.value);
                // Steps of 5 g can stop just short of the full package.
                setUse(next + step > max ? max : next);
              }} />
            <span className="weight">
              <input id="photo-weight" type="number" inputMode="numeric" min="1" max="5000" aria-label={`${t('packageWeight')} (${t('grams')})`}
                value={weight} onChange={(e) => { setWeight(e.target.value); setCount(null); }} />g
            </span>
          </div>
          {count !== null && (
            <Counter label={t('pieces')} value={count} min={1} max={60} onChange={(n) => {
              setCount(n);
              setWeight(String(n * result.pieces!.grams));
            }} />
          )}
        </div>
        {!typed && <p className="footnote">{source}</p>}
        {fromPhoto && (
          <>
            <div className="card per100">
              <p>{t('per100')} <strong>{Math.round(kcal(per100))} {t('kcal')}</strong></p>
              <div>
                {MACROS.map((m: Macro) => (
                  <label key={m} className={m}>
                    <span>{t(m)}</span>
                    <span className="weight"><input id={`photo-${m}`} type="text" inputMode="decimal" value={values[m]} aria-invalid={!possible}
                      onChange={(e) => { setValues({ ...values, [m]: e.target.value }); setChanged(true); }} />g</span>
                  </label>
                ))}
              </div>
            </div>
            {!possible ? <p className="error" role="alert">{t('impossible')}</p>
              : !changed && <p className={result.labelDoubtful ? 'error' : 'footnote'}>{t(result.labelDoubtful ? 'labelDoubtful' : result.nutritionFrom === 'label' ? 'nutritionFromLabel' : 'nutritionTypical')}</p>}
          </>
        )}
      </form>
    </Sheet>
  );
}
