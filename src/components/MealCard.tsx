import { useEffect, useId, useState } from 'react';
import { useApp } from '../context';
import { kcal, mealMacros } from '../domain/nutrition';
import { MACROS, type Basis, type Meal } from '../domain/types';
import { inLang } from '../i18n';
import { Cooking } from './Cooking';
import { Icon, Ring, Score } from './parts';

export function MealCard({ meal, basis }: { meal: Meal; basis: Basis }) {
  const { t, lang, isSaved, toggleSaved, needSteps } = useApp();
  const [open, setOpen] = useState(false);
  const id = useId();
  const macros = mealMacros(meal, basis);
  const saved = isSaved(meal.id);
  // Only when opened: most meals are looked at once and never cooked.
  useEffect(() => { if (open) needSteps(meal); }, [open]);
  return (
    <article className={`card meal${open ? ' open' : ''}`}>
      <header>
        <Ring macros={macros}><b>{Math.round(kcal(macros))}</b><small>{t('kcal')}</small></Ring>
        <div>
          <h3>
            <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>{inLang(meal.name, lang)}</button>
          </h3>
          <p className="meal-facts"><Icon name="clock" />{meal.minutes} {t('min')} · {t(basis === 'serving' ? 'perServingShort' : 'perRecipeShort')}</p>
          {meal.complexity && (
            <p className="scores"><Score kind="complexity" value={meal.complexity} max={3} /><Score kind="spice" value={meal.spice ?? 0} max={3} /></p>
          )}
        </div>
        <button type="button" className="icon-button" aria-pressed={saved} aria-label={t(saved ? 'unsaveMeal' : 'saveMeal')} onClick={() => toggleSaved(meal)}>
          <Icon name="saved" filled={saved} />
        </button>
      </header>
      <dl className="values">
        {MACROS.map((m) => <div key={m} className={m}><dt>{t(m)}</dt><dd>{Math.round(macros[m])} g</dd></div>)}
      </dl>
      <div id={id} hidden={!open}>
        {open && (
          <>
            <h4>{t('ingredients')} <small>{meal.servings} {t(meal.servings === 1 ? 'servingOne' : 'servingMany')}</small></h4>
            <ul className="amounts">
              {meal.ingredients.map((i, n) => (
                <li key={n}><span>{inLang(i.name, lang)}{i.own && <mark>{t('yours')}</mark>}</span><b>{i.grams} g</b></li>
              ))}
            </ul>
            {!!meal.seasonings?.length && (
              <>
                <h5>{t('seasonings')}</h5>
                <ul className="seasonings">{meal.seasonings.map((name, n) => <li key={n}>{name}</li>)}</ul>
              </>
            )}
            <Cooking meal={meal} />
            <p className="footnote">{t('estimate')}</p>
          </>
        )}
      </div>
    </article>
  );
}
