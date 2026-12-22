import { useRef, useState } from 'react';
import { useApp } from '../context';
import type { Ingredient, Kind } from '../domain/types';
import { failureKey, inLang, type Key } from '../i18n';
import type { FoodInfo, Planner } from '../services/planner';
import { chipClass } from './Ingredients';
import { Segmented, Sheet } from './parts';

export const newId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;

/**
 * Keeps track of what the typed name stands for. The example planner answers while typing;
 * Claude is asked only once, when the form is sent.
 */
export function useFood(planner: Planner, start: { name: string; info: FoodInfo | null; kind: Kind }) {
  const [name, setName] = useState(start.name);
  const [info, setInfo] = useState(start.info);
  const [kind, setKind] = useState(start.kind);
  const [chosen, setChosen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<Key | null>(null);
  const notFound: Key = planner.isExample ? 'unknownFood' : 'notFood';

  return {
    name, kind, busy, error,
    /** False after another name was typed, until that is looked up. */
    known: info !== null,
    /** Specific or generic is known once the food is. */
    showKind: planner.isExample || info !== null,
    change(value: string, found: FoodInfo | null) {
      setName(value);
      setInfo(found);
      setError(null);
      setChosen(false);
      if (found) setKind(found.kind);
    },
    chooseKind(value: Kind) {
      setKind(value);
      setChosen(true);
    },
    /** The finished food, or null after showing why there is none. */
    async resolve(): Promise<FoodInfo | null> {
      if (info) return { ...info, kind };
      if (!name.trim()) { setError(notFound); return null; }
      setBusy(true);
      try {
        const found = planner.isExample ? null : await planner.lookup(name);
        if (!found) { setError(notFound); return null; }
        return chosen ? { ...found, kind } : found;
      } catch (e) {
        setError(failureKey(e));
        return null;
      } finally {
        setBusy(false);
      }
    },
  };
}

/** Name field with suggestions. Reports the food it recognises. */
export function FoodField(props: { planner: Planner; value: string; onChange: (value: string, info: FoodInfo | null) => void }) {
  const { t, lang } = useApp();
  const latest = useRef('');
  return (
    <label className="row">
      <span>{t('name')}</span>
      <input id="food-name" type="text" placeholder={t('neverUseHint')} list="food-names" autoComplete="off" value={props.value} onChange={async (e) => {
        const value = e.target.value;
        latest.current = value;
        props.onChange(value, null);
        if (!props.planner.isExample) return;
        const info = await props.planner.lookup(value);
        // A slow answer for an earlier name must not replace a newer one.
        if (info && latest.current === value) props.onChange(value, info);
      }} />
      <datalist id="food-names">
        {props.planner.suggestions().map((s) => <option key={inLang(s, 'en')} value={inLang(s, lang)} />)}
      </datalist>
    </label>
  );
}

export function KindField(props: { kind: Kind; wanted: boolean; onChange: (kind: Kind) => void }) {
  const { t } = useApp();
  const hint = props.wanted
    ? t(props.kind === 'generic' ? 'genericHint' : 'specificHint')
    : t(props.kind === 'generic' ? 'genericNo' : 'specificNo');
  return (
    <div className={`kind ${chipClass(props).replace('chip ', '')}`}>
      <Segmented hideLabel label={`${t('specific')} / ${t('generic')}`} value={props.kind} onChange={props.onChange}
        options={[{ value: 'specific', label: t('specific') }, { value: 'generic', label: t('generic') }]} />
      <p className="footnote">{hint}</p>
    </div>
  );
}

export function IngredientSheet(props: {
  planner: Planner;
  item: Ingredient | null;
  onSave: (item: Ingredient) => void;
  onRemove: (id: string) => void;
  onClose: () => void;
}) {
  const { t, lang } = useApp();
  const { item } = props;
  const food = useFood(props.planner, {
    name: item ? inLang(item.name, lang) : '',
    info: item && { name: item.name, kind: item.kind, per100: item.per100 },
    kind: item?.kind ?? 'specific',
  });
  const [wanted, setWanted] = useState(item?.wanted ?? true);
  const [grams, setGrams] = useState(item?.grams ? String(item.grams) : '');

  return (
    <Sheet title={t(item ? 'editIngredient' : 'addIngredient')} onClose={props.onClose}
      action={{ form: 'food-form', label: t(item ? 'save' : 'add'), busy: food.busy }}>
      <form id="food-form" onSubmit={async (e) => {
        e.preventDefault();
        const info = await food.resolve();
        if (!info) return;
        props.onSave({
          ...info, wanted, id: item?.id ?? newId(), grams: wanted ? Math.round(Number(grams)) : 0,
          ...(item?.thumb ? { thumb: item.thumb } : {}),
        });
      }}>
        <Segmented hideLabel label={`${t('wanted')} / ${t('unwanted')}`} value={wanted ? 'yes' : 'no'} onChange={(v) => setWanted(v === 'yes')}
          options={[{ value: 'yes', label: t('wanted') }, { value: 'no', label: t('unwanted') }]} />
        <div className="card list">
          <FoodField planner={props.planner} value={food.name} onChange={food.change} />
          {wanted && (
            <label className="row">
              <span>{t('amount')}</span>
              <span className="unit">
                <input id="food-grams" type="number" inputMode="numeric" min="1" max="5000" required placeholder="0" aria-label={`${t('amount')} (${t('grams')})`}
                  value={grams} onChange={(e) => setGrams(e.target.value)} />g
              </span>
            </label>
          )}
        </div>
        {wanted && <p className="footnote">{t('amountNote')}</p>}
        {food.error && <p className="error" role="alert">{t(food.error)}</p>}
        {food.showKind && <KindField kind={food.kind} wanted={wanted} onChange={food.chooseKind} />}
        {item && <button type="button" className="card row-button danger" onClick={() => props.onRemove(item.id)}>{t('remove')}</button>}
      </form>
    </Sheet>
  );
}
