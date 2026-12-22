import { useEffect, useRef, useState } from 'react';
import { useApp } from '../context';
import { draftOf, editMeal, nudge, type MealDraft } from '../domain/edit';
import { high, kcal, low, mealMacros, misses } from '../domain/nutrition';
import { MACROS, type Meal, type MealIngredient } from '../domain/types';
import { inLang, rangeText } from '../i18n';
import type { Planner } from '../services/planner';
import { Cooking } from './Cooking';
import { FoodField, useFood } from './IngredientSheet';
import { Icon, Ring, Score, Sheet } from './parts';

/** One meal on a page of its own: nutrition, ingredients that can be changed, and the steps. */
export function Recipe(props: {
  meal: Meal;
  planner: Planner;
  /** Name of the tab to go back to. */
  back: string;
  onBack: () => void;
  onChange: (meal: Meal) => void;
}) {
  const { t, lang, isSaved, toggleSaved, needSteps } = useApp();
  const { meal } = props;
  const [draft, setDraft] = useState<MealDraft | null>(null);
  const [adding, setAdding] = useState(false);
  const title = useRef<HTMLHeadingElement>(null);
  const top = useRef<HTMLDivElement>(null);
  const saved = isSaved(meal.id);
  const basis = meal.goal?.basis ?? 'serving';
  const now = draft ? { ...meal, ingredients: draft.ingredients } : meal;
  const macros = mealMacros(now, basis);
  const outside = meal.goal ? misses(macros, meal.goal.ranges) : [];
  const left = draft?.ingredients.filter((i) => i.grams > 0).length ?? 1;

  useEffect(() => { title.current?.focus({ preventScroll: true }); }, []);
  // Most meals are never opened, so their steps are written only here.
  useEffect(() => { if (!draft) needSteps(meal); }, [meal, draft]);

  const setGrams = (n: number, grams: number) =>
    setDraft((d) => d && { ...d, ingredients: d.ingredients.map((i, k) => (k === n ? { ...i, grams } : i)) });
  const finish = (next: Meal) => {
    setDraft(null);
    if (next !== meal) props.onChange(next);
    top.current?.scrollIntoView({ block: 'start' });
  };

  return (
    <>
      <div className="pagebar">
        <button type="button" className="back" onClick={props.onBack}><Icon name="chevron" />{props.back}</button>
        <button type="button" className="icon-button" aria-pressed={saved} aria-label={t(saved ? 'unsaveMeal' : 'saveMeal')} onClick={() => toggleSaved(meal)}>
          <Icon name="saved" filled={saved} />
        </button>
      </div>
      <article className="recipe">
        <h1 ref={title} tabIndex={-1}>{inLang(meal.name, lang)}</h1>
        <p className="meal-facts">
          <Icon name="clock" />{meal.minutes} {t('min')} · {meal.servings} {t(meal.servings === 1 ? 'servingOne' : 'servingMany')}
          {meal.complexity && <span className="scores"><Score kind="complexity" value={meal.complexity} max={3} /><Score kind="spice" value={meal.spice ?? 0} max={3} /></span>}
        </p>

        <section className={`card nutrition${draft ? ' stay' : ''}`} aria-label={t('sliders')}>
          <Ring macros={macros}><b>{Math.round(kcal(macros))}</b><small>{t('kcal')}</small></Ring>
          <dl className="values">
            {MACROS.map((m) => {
              const range = meal.goal?.ranges[m];
              const off = outside.includes(m);
              return (
                <div key={m} className={`${m}${off ? ' off' : ''}`}>
                  <dt>{t(m)}</dt>
                  <dd>{Math.round(macros[m])} g</dd>
                  {range && <dd className="goal">{off ? t(macros[m] > high(range) ? 'over' : 'under', { x: macros[m] > high(range) ? high(range) : low(range) }) : rangeText(range, t)}</dd>}
                </div>
              );
            })}
          </dl>
          <p className="footnote" aria-live="polite">
            {t(basis === 'serving' ? 'perServingShort' : 'perRecipeShort')}
            {outside.length > 0 && <strong> · {t('outside')}</strong>}
          </p>
        </section>

        <div className="recipe-head" ref={top}>
          <h2>{t('ingredients')}</h2>
          {!draft && <button type="button" className="button tinted" onClick={() => setDraft(draftOf(meal))}>{t('change')}</button>}
        </div>
        {draft ? (
          <>
            <ul className="card list editing">
              {draft.ingredients.map((i, n) => {
                const name = inLang(i.name, lang);
                return (
                  <li key={i.was ?? `new-${n}`}>
                    <button type="button" className="take-out" aria-label={`${t('remove')}: ${name}`}
                      onClick={() => setDraft({ ...draft, ingredients: draft.ingredients.filter((_, k) => k !== n) })}><Icon name="minus" /></button>
                    <span>{name}</span>
                    <span className="counter" role="group" aria-label={name}>
                      <button type="button" aria-label={t('less')} disabled={i.grams <= 1} onClick={() => setGrams(n, nudge(i.grams, false))}><Icon name="minus" /></button>
                      <label><input type="number" inputMode="numeric" min="0" max="5000" aria-label={`${name} (${t('grams')})`} value={i.grams || ''}
                        onFocus={(e) => e.target.select()}
                        onChange={(e) => setGrams(n, Math.min(5000, Math.max(0, Math.round(Number(e.target.value) || 0))))} />g</label>
                      <button type="button" aria-label={t('more')} onClick={() => setGrams(n, nudge(i.grams, true))}><Icon name="plus" /></button>
                    </span>
                  </li>
                );
              })}
              <li><button type="button" className="add-row" onClick={() => setAdding(true)}><Icon name="plus" />{t('addIngredient')}</button></li>
            </ul>
            {draft.seasonings.length > 0 && (
              <>
                <h3>{t('seasonings')}</h3>
                <ul className="card list editing">
                  {draft.seasonings.map((name, n) => (
                    <li key={`${n}-${name}`}>
                      <button type="button" className="take-out" aria-label={`${t('remove')}: ${name}`}
                        onClick={() => setDraft({ ...draft, seasonings: draft.seasonings.filter((_, k) => k !== n) })}><Icon name="minus" /></button>
                      <span>{name}</span>
                    </li>
                  ))}
                </ul>
              </>
            )}
            <p className="footnote">{t('editNote')}</p>
            <div className="create two">
              <button type="button" className="button glass" onClick={() => setDraft(null)}>{t('cancel')}</button>
              <button type="button" className="button primary" disabled={!left} onClick={() => finish(editMeal(meal, draft))}>{t('ready')}</button>
            </div>
          </>
        ) : (
          <>
            <ul className="card list amounts">
              {meal.ingredients.map((i, n) => (
                <li key={n}><span>{inLang(i.name, lang)}{i.own && <mark>{t('yours')}</mark>}</span><b>{i.grams} g</b></li>
              ))}
            </ul>
            {!!meal.seasonings?.length && (
              <>
                <h3>{t('seasonings')}</h3>
                <ul className="card seasonings">{meal.seasonings.map((name, n) => <li key={n}>{name}</li>)}</ul>
              </>
            )}
            <Cooking meal={meal} />
            <p className="footnote">{t('estimate')}</p>
          </>
        )}
      </article>
      {adding && draft && <AddSheet planner={props.planner} onClose={() => setAdding(false)} onAdd={(item) => {
        setDraft({ ...draft, ingredients: [...draft.ingredients, item] });
        setAdding(false);
      }} />}
    </>
  );
}

function AddSheet(props: { planner: Planner; onAdd: (item: MealIngredient) => void; onClose: () => void }) {
  const { t } = useApp();
  const food = useFood(props.planner, { name: '', info: null, kind: 'specific' });
  const [grams, setGrams] = useState('');
  return (
    <Sheet title={t('addIngredient')} onClose={props.onClose} action={{ form: 'add-form', label: t('add'), busy: food.busy }}>
      <form id="add-form" onSubmit={async (e) => {
        e.preventDefault();
        const info = await food.resolve();
        if (info) props.onAdd({ name: info.name, per100: info.per100, grams: Math.round(Number(grams)), own: true });
      }}>
        <div className="card list">
          <FoodField planner={props.planner} value={food.name} onChange={food.change} />
          <label className="row">
            <span>{t('amount')}</span>
            <span className="unit">
              <input id="food-grams" type="number" inputMode="numeric" min="1" max="5000" required placeholder="0" aria-label={`${t('amount')} (${t('grams')})`}
                value={grams} onChange={(e) => setGrams(e.target.value)} />g
            </span>
          </label>
        </div>
        <p className="footnote">{t('amountNote')}</p>
        {food.error && <p className="error" role="alert">{t(food.error)}</p>}
      </form>
    </Sheet>
  );
}
