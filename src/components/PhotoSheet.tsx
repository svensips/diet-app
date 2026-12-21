import { useState } from 'react';
import { useApp } from '../context';
import type { Ingredient } from '../domain/types';
import { inLang } from '../i18n';
import type { PhotoResult, Planner } from '../services/planner';
import { FoodField, KindField, newId, useFood } from './IngredientSheet';
import { Sheet } from './parts';

export function PhotoSheet(props: {
  planner: Planner;
  image: string;
  /** Small copy that is stored with the ingredient. */
  thumb: string;
  result: PhotoResult;
  onSave: (item: Ingredient) => void;
  onClose: () => void;
}) {
  const { t, lang } = useApp();
  const { result } = props;
  const food = useFood(props.planner, { name: inLang(result.name, lang), info: result, kind: result.kind });
  const [weight, setWeight] = useState(String(result.packageGrams));
  /** Null until the slider is moved: the whole package, also when its weight is corrected. */
  const [use, setUse] = useState<number | null>(null);
  const max = Math.max(0, Math.min(5000, Math.round(Number(weight)) || 0));
  const amount = Math.min(use ?? max, max);
  const step = max > 200 ? 5 : 1;

  return (
    <Sheet title={t('addIngredient')} onClose={props.onClose}
      action={{ form: 'photo-form', label: t('add'), busy: food.busy, disabled: amount < 1 }}>
      <form id="photo-form" onSubmit={async (e) => {
        e.preventDefault();
        if (amount < 1) return;
        const info = await food.resolve();
        if (!info) return;
        props.onSave({ id: newId(), name: info.name, per100: info.per100, kind: info.kind, wanted: true, grams: amount, thumb: props.thumb });
      }}>
        <img className="photo" src={props.image} alt={food.name} />
        {props.planner.isExample && <p className="footnote">{t('examplePhoto')}</p>}
        <div className="card list"><FoodField planner={props.planner} value={food.name} onChange={food.change} /></div>
        {food.error && <p className="error" role="alert">{t(food.error)}</p>}
        {food.showKind && <KindField kind={food.kind} wanted onChange={food.chooseKind} />}
        <div className="card use">
          <label htmlFor="photo-use">{t('useAmount')} <strong>{amount} g</strong></label>
          <div className="use-row">
            <span>0</span>
            <input id="photo-use" type="range" min="0" max={max} step={step} value={amount}
              style={{ '--value': `${max ? (amount / max) * 100 : 0}%` } as React.CSSProperties}
              aria-valuetext={`${amount} g`} onChange={(e) => {
                const next = Number(e.target.value);
                // Steps of 5 g can stop just short of the full package.
                setUse(next + step > max ? max : next);
              }} />
            <span className="weight">
              <input id="photo-weight" type="number" inputMode="numeric" min="1" max="5000" aria-label={`${t('packageWeight')} (${t('grams')})`}
                value={weight} onChange={(e) => setWeight(e.target.value)} />g
            </span>
          </div>
        </div>
        {result.weightGuessed && <p className="footnote">{t('weightGuess')}</p>}
      </form>
    </Sheet>
  );
}
