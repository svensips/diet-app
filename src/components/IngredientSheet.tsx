import { useRef, useState } from 'react';
import { useApp } from '../context';
import type { Ingredient, Kind } from '../domain/types';
import { inLang } from '../i18n';
import type { FoodInfo, Planner } from '../services/planner';
import { chipClass } from './Ingredients';
import { Segmented, Sheet } from './parts';

export const newId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;

/** Name field with suggestions. Reports the food it recognises. */
export function FoodField(props: { planner: Planner; value: string; onChange: (value: string, info: FoodInfo | null) => void }) {
  const { t, lang } = useApp();
  const latest = useRef('');
  return (
    <label className="field">
      <span>{t('name')}</span>
      <input id="food-name" type="text" list="food-names" autoComplete="off" value={props.value} onChange={async (e) => {
        const value = e.target.value;
        latest.current = value;
        props.onChange(value, null);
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
      <p className="hint">{hint}</p>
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
  const [name, setName] = useState(item ? inLang(item.name, lang) : '');
  const [info, setInfo] = useState<FoodInfo | null>(item && { name: item.name, kind: item.kind, per100: item.per100 });
  const [wanted, setWanted] = useState(item?.wanted ?? true);
  const [kind, setKind] = useState<Kind>(item?.kind ?? 'specific');
  const [grams, setGrams] = useState(item?.grams ? String(item.grams) : '');
  const [tried, setTried] = useState(false);
  const amount = Math.round(Number(grams));
  const ready = info !== null && (!wanted || amount > 0);

  return (
    <Sheet title={t(item ? 'editIngredient' : 'addIngredient')} onClose={props.onClose}>
      <form onSubmit={(e) => {
        e.preventDefault();
        setTried(true);
        if (!ready) return;
        props.onSave({
          ...info, kind, wanted, id: item?.id ?? newId(), grams: wanted ? amount : 0,
          ...(item?.thumb ? { thumb: item.thumb } : {}),
        });
      }}>
        <Segmented hideLabel label={`${t('wanted')} / ${t('unwanted')}`} value={wanted ? 'yes' : 'no'} onChange={(v) => setWanted(v === 'yes')}
          options={[{ value: 'yes', label: t('wanted') }, { value: 'no', label: t('unwanted') }]} />
        <FoodField planner={props.planner} value={name} onChange={(value, found) => {
          setName(value);
          setInfo(found);
          if (found) setKind(found.kind);
        }} />
        {tried && !info && <p className="error" role="alert">{t('unknownFood')}</p>}
        <KindField kind={kind} wanted={wanted} onChange={setKind} />
        {wanted && (
          <label className="field">
            <span>{t('totalAmount')} ({t('grams')})</span>
            <input id="food-grams" type="number" inputMode="numeric" min="1" max="5000" required value={grams} onChange={(e) => setGrams(e.target.value)} />
          </label>
        )}
        <div className="buttons">
          <button type="submit" className="button primary">{t(item ? 'save' : 'add')}</button>
          {item && <button type="button" className="button" onClick={() => props.onRemove(item.id)}>{t('remove')}</button>}
        </div>
      </form>
    </Sheet>
  );
}
