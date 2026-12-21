import { useState } from 'react';
import { useApp } from '../context';
import type { Ingredient, Kind } from '../domain/types';
import { inLang } from '../i18n';
import type { FoodInfo, PhotoResult, Planner } from '../services/planner';
import { FoodField, KindField, newId } from './IngredientSheet';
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
  const [name, setName] = useState(inLang(result.name, lang));
  const [info, setInfo] = useState<FoodInfo | null>(result);
  const [kind, setKind] = useState<Kind>(result.kind);
  const [weight, setWeight] = useState(String(result.packageGrams));
  const [use, setUse] = useState(0);
  const max = Math.max(0, Math.min(5000, Math.round(Number(weight)) || 0));
  const amount = Math.min(use, max);

  return (
    <Sheet title={t('photo')} onClose={props.onClose}>
      <form onSubmit={(e) => {
        e.preventDefault();
        if (!info || amount < 1) return;
        props.onSave({ id: newId(), name: info.name, per100: info.per100, kind, wanted: true, grams: amount, thumb: props.thumb });
      }}>
        <img className="photo" src={props.image} alt={name} />
        {props.planner.isExample && <p className="hint">{t('examplePhoto')}</p>}
        <FoodField planner={props.planner} value={name} onChange={(value, found) => {
          setName(value);
          setInfo(found);
          if (found) setKind(found.kind);
        }} />
        {!info && <p className="error" role="status">{t('unknownFood')}</p>}
        <KindField kind={kind} wanted onChange={setKind} />
        <div className="use">
          <label htmlFor="photo-use">{t('useAmount')} <strong>{amount} g</strong></label>
          <div className="use-row">
            <span>0</span>
            <input id="photo-use" type="range" min="0" max={max} step={max > 200 ? 5 : 1} value={amount}
              style={{ '--value': `${max ? (amount / max) * 100 : 0}%` } as React.CSSProperties}
              aria-valuetext={`${amount} g`} onChange={(e) => setUse(Number(e.target.value))} />
            <span className="weight">
              <input id="photo-weight" type="number" inputMode="numeric" min="1" max="5000" aria-label={`${t('packageWeight')} (${t('grams')})`}
                value={weight} onChange={(e) => setWeight(e.target.value)} />g
            </span>
          </div>
          {result.weightGuessed && <p className="hint">{t('weightGuess')}</p>}
        </div>
        <div className="buttons">
          <button type="submit" className="button primary" disabled={!info || amount < 1}>{t('add')}</button>
          <button type="button" className="button" onClick={props.onClose}>{t('cancel')}</button>
        </div>
      </form>
    </Sheet>
  );
}
