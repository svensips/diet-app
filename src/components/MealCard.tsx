import { useApp } from '../context';
import { kcal, mealMacros } from '../domain/nutrition';
import { MACROS, type Meal } from '../domain/types';
import { inLang } from '../i18n';
import { Icon, Ring, Score } from './parts';

/** A meal in a list, with what goes in it. Tapping it opens the recipe. */
export function MealCard({ meal }: { meal: Meal }) {
  const { t, lang, isSaved, toggleSaved, openMeal } = useApp();
  const basis = meal.goal?.basis ?? 'serving';
  const macros = mealMacros(meal, basis);
  const saved = isSaved(meal.id);
  return (
    <article className="card meal">
      <header>
        <Ring macros={macros}><b>{Math.round(kcal(macros))}</b><small>{t('kcal')}</small></Ring>
        <div>
          <h3><button type="button" onClick={() => openMeal(meal)}>{inLang(meal.name, lang)}</button></h3>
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
      <ul className="contents" aria-label={t('ingredients')}>
        {meal.ingredients.map((i, n) => <li key={n} className={i.own ? 'own' : undefined}>{inLang(i.name, lang)} <b>{i.grams} g</b></li>)}
      </ul>
      <p className="open-recipe" aria-hidden="true">{t('viewRecipe')}<Icon name="chevron" /></p>
    </article>
  );
}
