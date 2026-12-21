import { useEffect, useMemo, useRef, useState } from 'react';
import { accountPlanner } from './artifact/accountPlanner';
import { AccountStore } from './artifact/accountStore';
import { use } from './artifact/runtime';
import { Ingredients } from './components/Ingredients';
import { MealCard } from './components/MealCard';
import { Icon, Section } from './components/parts';
import { SettingsTab } from './components/SettingsTab';
import { Sliders } from './components/Sliders';
import { Context, type AppContext } from './context';
import { DEFAULT_RANGES, defaultSettings } from './domain/defaults';
import { convertBasis, effective, floors } from './domain/nutrition';
import type { Basis, Ingredient, Meal, MealRequest, Ranges, Settings } from './domain/types';
import { failureKey, inLang, translator, type Key } from './i18n';
import { claudePlanner } from './services/claudePlanner';
import { examplePlanner } from './services/examplePlanner';
import type { MealsResult } from './services/planner';
import { clearStored, useStored } from './storage';

/** The page built with `--mode preview` runs inside Claude, on the viewer's own account. */
const IN_CLAUDE = import.meta.env.MODE === 'preview' && 'claude' in window;
const TABS = ['recipes', 'saved', 'settings'] as const;
type Tab = (typeof TABS)[number];

interface Results {
  meals: Meal[];
  basis: Basis;
  /** The request these meals answer, to notice later changes. */
  signature: string;
}
/** Null means "use the default from Settings". */
interface Portion {
  servings: number | null;
  basis: Basis | null;
}
type Failure = Extract<MealsResult, { ok: false }> | { reason: 'error'; text: Key };

const signatureOf = ({ settings, ...rest }: MealRequest) => {
  const { mealCount, diet, allergies, neverUse, maxMinutes, equipment } = settings;
  return JSON.stringify([
    rest.ingredients.map((i) => [inLang(i.name, 'en'), i.kind, i.wanted, i.grams]),
    rest.ranges, rest.basis, rest.servings, mealCount, diet, allergies, neverUse, maxMinutes, equipment,
  ]);
};

export function App() {
  const [data, setData] = useState(0);
  return <Main key={data} onDelete={() => { clearStored(); setData(data + 1); }} />;
}

function Main({ onDelete }: { onDelete: () => void }) {
  const [settings, setSettings] = useStored<Settings>('settings', defaultSettings(navigator.language));
  const [ingredients, setIngredients] = useStored<Ingredient[]>('ingredients', []);
  const [choice, setChoice] = useStored<Ranges>('ranges', DEFAULT_RANGES);
  const [portion, setPortion] = useStored<Portion>('portion', { servings: null, basis: null });
  const [open, setOpen] = useStored('open', { ingredients: true, sliders: true, meals: true });
  const [results, setResults] = useStored<Results | null>('results', null);
  const [saved, setSaved] = useStored<Meal[]>('saved', []);
  const [progress, setProgressAll] = useStored<Record<string, number>>('progress', {});
  const [code, setCode] = useStored('code', '');
  const [tab, setTab] = useState<Tab>('recipes');
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<Failure | null>(null);
  const [removed, setRemoved] = useState<{ meal: Meal; index: number } | null>(null);

  const { lang } = settings;
  const [hasClaude, setHasClaude] = useState(IN_CLAUDE);
  const planner = useMemo(() => {
    if (IN_CLAUDE) return hasClaude ? accountPlanner(lang) : examplePlanner;
    return code ? claudePlanner(code, lang) : examplePlanner;
  }, [code, hasClaude, lang]);

  const store = useRef<AccountStore | null>(null);
  const [keptOnline, setKeptOnline] = useState(false);
  const [notKept, setNotKept] = useState(false);
  const [moved, setMoved] = useStored('moved', false);
  const t = useMemo(() => translator(lang), [lang]);
  const servings = portion.servings ?? settings.servings;
  const basis = portion.basis ?? settings.basis;
  const floor = floors(ingredients, basis, servings);
  const ranges = effective(choice, floor);
  const request: MealRequest = { ingredients, ranges, basis, servings, settings };
  const signature = signatureOf(request);
  const toggle = (key: keyof typeof open) => () => setOpen((o) => ({ ...o, [key]: !o[key] }));

  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  useEffect(() => { document.documentElement.dataset.appearance = settings.appearance; }, [settings.appearance]);
  useEffect(() => {
    if (IN_CLAUDE) void use('sample').then((s) => setHasClaude(s !== null));
  }, []);
  useEffect(() => {
    if (!IN_CLAUDE) return;
    let gone = false;
    // Meals saved before there was online storage go along once.
    let toMove = moved ? [] : saved;
    void AccountStore.open((kept, opened) => {
      const moving = toMove.filter((m) => !kept.saved.some((k) => k.id === m.id));
      toMove = [];
      setSaved([...kept.saved, ...moving]);
      if (kept.settings) setSettings((s) => ({ ...s, ...kept.settings }));
      moving.forEach((m, i) => void opened.saveMeal(m, Date.now() - i));
      setMoved(true);
    }, () => setNotKept(true)).then((opened) => {
      if (gone) return opened?.close();
      store.current = opened;
      setKeptOnline(opened !== null);
    });
    return () => { gone = true; store.current?.close(); store.current = null; };
    // Opens once. The setters are stable and the first `saved` is the one to move.
  }, []);
  useEffect(() => { window.scrollTo(0, 0); }, [tab]);
  useEffect(() => {
    if (!removed) return;
    const id = setTimeout(() => setRemoved(null), 6000);
    return () => clearTimeout(id);
  }, [removed]);

  async function create() {
    setBusy(true);
    setFailure(null);
    try {
      const result = await planner.createMeals(request);
      if (result.ok) {
        setResults({ meals: result.meals, basis, signature });
      } else {
        setResults(null);
        setFailure(result);
      }
    } catch (error) {
      // Earlier meals stay: they are still good to cook.
      setFailure({ reason: 'error', text: failureKey(error) });
    }
    setBusy(false);
  }

  const app: AppContext = {
    t, lang, settings, progress,
    isSaved: (id) => saved.some((m) => m.id === id),
    toggleSaved: (meal) => {
      const index = saved.findIndex((m) => m.id === meal.id);
      setSaved(index < 0 ? [meal, ...saved] : saved.filter((m) => m.id !== meal.id));
      setNotKept(false);
      void (index < 0 ? store.current?.saveMeal(meal, Date.now()) : store.current?.removeMeal(meal.id));
      setRemoved(index < 0 ? null : { meal, index });
    },
    setProgress: (id, done) => setProgressAll((p) => ({ ...p, [id]: done })),
  };

  const shown = results ? (open.meals ? results.meals : results.meals.slice(0, 1)) : [];

  return (
    <Context.Provider value={app}>
      <header className="top">
        <h1>{t(tab)}</h1>
        {planner.isExample && <p>{t('example')}</p>}
      </header>
      <main>
        {notKept && <p className="notice" role="alert">{t('notKept')}</p>}
        {tab === 'recipes' && (
          <>
            <Ingredients planner={planner} items={ingredients} open={open.ingredients} onToggle={toggle('ingredients')}
              onSave={(item) => setIngredients((list) => (list.some((i) => i.id === item.id) ? list.map((i) => (i.id === item.id ? item : i)) : [...list, item]))}
              onRemove={(id) => setIngredients((list) => list.filter((i) => i.id !== id))} />
            <Sliders ranges={ranges} floor={floor} basis={basis} servings={servings} open={open.sliders} onToggle={toggle('sliders')}
              onRange={(macro, value) => setChoice((c) => ({ ...c, [macro]: value }))}
              onServings={(n) => setPortion((p) => ({ ...p, servings: n }))}
              onBasis={(next) => {
                if (next === basis) return;
                setChoice((c) => convertBasis(c, next, servings));
                setPortion((p) => ({ ...p, basis: next }));
              }} />
            <button type="button" className="button primary create" disabled={busy} onClick={() => void create()}>
              {t(busy ? 'creating' : 'create')}
            </button>
            <Section title={t('meals')} count={results?.meals.length} open={open.meals} onToggle={toggle('meals')}>
              <div aria-live="polite">
                {busy && !planner.isExample && <p className="notice">{t('writing')}</p>}
                {failure && <p className="error">{failureText(failure, t, lang)}</p>}
                {!failure && !results && <p className="hint">{t('noMeals')}</p>}
                {results && results.signature !== signature && <p className="notice">{t('stale')}</p>}
              </div>
              {shown.map((meal) => <MealCard key={meal.id} meal={meal} basis={results!.basis} />)}
            </Section>
          </>
        )}
        {tab === 'saved' && (saved.length
          ? saved.map((meal) => <MealCard key={meal.id} meal={meal} basis="serving" />)
          : <p className="empty">{t('noSaved')}</p>)}
        {tab === 'settings' && <SettingsTab code={code} onCode={setCode} inClaude={IN_CLAUDE} keptOnline={keptOnline}
          onChange={(patch) => {
            const next = { ...settings, ...patch };
            setSettings(next);
            setNotKept(false);
            void store.current?.saveSettings(next);
          }}
          onDelete={async () => {
            if (!store.current || await store.current.clear()) onDelete();
          }} />}
      </main>
      {removed && (
        <div className="toast" role="status">
          {t('mealRemoved')}
          <button type="button" onClick={() => {
            setSaved((list) => [...list.slice(0, removed.index), removed.meal, ...list.slice(removed.index)]);
            void store.current?.saveMeal(removed.meal, Date.now());
            setRemoved(null);
          }}>{t('undo')}</button>
        </div>
      )}
      <nav className="tabs">
        {TABS.map((name) => (
          <button key={name} type="button" aria-current={tab === name ? 'page' : undefined} onClick={() => setTab(name)}>
            <Icon name={name} filled={name === 'saved' && tab === name} />{t(name)}
          </button>
        ))}
      </nav>
    </Context.Provider>
  );
}

function failureText(failure: Failure, t: AppContext['t'], lang: Settings['lang']): string {
  switch (failure.reason) {
    case 'range': return t(failure.suggest === 'higher' ? 'higherFail' : 'lowerFail', { x: t(failure.macro) });
    case 'conflict': return t('conflictFail', { x: inLang(failure.name, lang) });
    case 'error': return t(failure.text);
    case 'filters': return t('filterFail');
  }
}
