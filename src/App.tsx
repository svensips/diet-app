import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { accountPlanner } from './artifact/accountPlanner';
import { AccountStore } from './artifact/accountStore';
import { use } from './artifact/runtime';
import { Ingredients } from './components/Ingredients';
import { MealCard } from './components/MealCard';
import { Icon, Section } from './components/parts';
import { Recipe } from './components/Recipe';
import { SettingsTab, type LastRun } from './components/SettingsTab';
import { Sliders } from './components/Sliders';
import { Waiting } from './components/Waiting';
import { Context, type AppContext, type Draft } from './context';
import { DEFAULT_RANGES, defaultSettings } from './domain/defaults';
import { convertBasis, effective, floors, including, isNarrow, misses, perMacro } from './domain/nutrition';
import type { Complexity, Spice } from './domain/levels';
import type { Basis, Ingredient, Meal, MealRequest, Range, Ranges, Settings } from './domain/types';
import { failureKey, inLang, rangeText, translator, type Key } from './i18n';
import { modelFirst } from './photo/modelFirst';
import { recogniser } from './photo/recogniser';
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
  /** The request these meals answer, to notice later changes. */
  signature: string;
}
/** Null means "use the default from Settings". */
interface Portion {
  complexity?: Complexity | null;
  spice?: Spice | null;
  servings: number | null;
  basis: Basis | null;
}
type Failure = Extract<MealsResult, { ok: false }> | { reason: 'error'; text: Key };

const signatureOf = ({ settings, ...rest }: MealRequest) => {
  const { mealCount, diet, allergies, neverUse, maxMinutes, equipment } = settings;
  return JSON.stringify([
    rest.ingredients.map((i) => [inLang(i.name, 'en'), i.kind, i.wanted, i.grams]),
    rest.ranges, rest.basis, rest.servings, rest.complexity, rest.spice, mealCount, diet, allergies, neverUse, maxMinutes, equipment,
  ]);
};

export function App() {
  const [data, setData] = useState(0);
  return <Main key={data} onDelete={() => { clearStored(); setData(data + 1); }} />;
}

function Main({ onDelete }: { onDelete: () => void }) {
  const [keptSettings, setSettings] = useStored<Settings>('settings', defaultSettings(navigator.language));
  // Settings kept by an earlier version can miss newer ones.
  const settings = useMemo(() => ({ ...defaultSettings(navigator.language), ...keptSettings }), [keptSettings]);
  const [ingredients, setIngredients] = useStored<Ingredient[]>('ingredients', []);
  const [keptChoice, setChoice] = useStored<Ranges>('ranges', DEFAULT_RANGES);
  // An earlier version kept a single number for a range that was always 5 g wide.
  const choice = useMemo(() => perMacro((m) => {
    const kept: Range | number = keptChoice[m];
    return typeof kept === 'number' ? { from: kept, to: kept + 1 } : kept;
  }), [keptChoice]);
  const [widthTip, setWidthTip] = useStored('widthTip', true);
  const [portion, setPortion] = useStored<Portion>('portion', { servings: null, basis: null });
  const [open, setOpen] = useStored('open', { ingredients: true, sliders: true, meals: true });
  const [results, setResults] = useStored<Results | null>('results', null);
  const [saved, setSaved] = useStored<Meal[]>('saved', []);
  const [progress, setProgressAll] = useStored<Record<string, number>>('progress', {});
  /** How long the last meals took in seconds, and which model wrote them. Undefined until a request ran to its end. */
  const [lastRun, setLastRun] = useStored<LastRun | null>('lastRun', null);
  const [model, setModel] = useStored<string | null | undefined>('model', undefined);
  const [code, setCode] = useStored('code', '');
  const [tab, setTab] = useState<Tab>('recipes');
  /** The recipe that is open on its own page. */
  const [page, setPage] = useState<Meal | null>(null);
  const listScroll = useRef(0);
  /** Set while meals are being made. */
  const [making, setMaking] = useState<{ stop: AbortController; ready: number; count: number; names: string[]; since: number } | null>(null);
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});
  /** The version of each meal whose steps are being written. */
  const writing = useRef(new Map<string, Meal>());
  const savedNow = useRef(saved);
  savedNow.current = saved;
  const mealsRef = useRef<HTMLDivElement>(null);
  const [failure, setFailure] = useState<Failure | null>(null);
  const [removed, setRemoved] = useState<{ text: Key; undo: () => void } | null>(null);

  const { lang } = settings;
  const [hasClaude, setHasClaude] = useState(IN_CLAUDE);
  const planner = useMemo(() => {
    if (IN_CLAUDE) return hasClaude ? modelFirst(accountPlanner(lang, setModel), recogniser) : examplePlanner;
    return code ? modelFirst(claudePlanner(code, lang), recogniser) : examplePlanner;
  }, [code, hasClaude, lang]);

  const store = useRef<AccountStore | null>(null);
  const [keptOnline, setKeptOnline] = useState(false);
  const [notKept, setNotKept] = useState(false);
  const [moved, setMoved] = useStored('moved', false);
  const t = useMemo(() => translator(lang), [lang]);
  const servings = portion.servings ?? settings.servings;
  const basis = portion.basis ?? settings.basis;
  const complexity = portion.complexity ?? settings.complexity;
  const spice = portion.spice ?? settings.spice;
  const floor = floors(ingredients, basis, servings);
  const ranges = effective(choice, floor);
  const request: MealRequest = { ingredients, ranges, basis, servings, complexity, spice, settings };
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
  useEffect(() => { window.scrollTo(0, 0); setRemoved(null); }, [tab]);
  const pageId = page?.id;
  useLayoutEffect(() => { window.scrollTo(0, pageId ? 0 : listScroll.current); }, [pageId]);
  const isMaking = making !== null;
  useEffect(() => {
    if (isMaking) mealsRef.current?.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }, [isMaking]);
  useEffect(() => {
    if (!removed) return;
    const id = setTimeout(() => setRemoved(null), 6000);
    return () => clearTimeout(id);
  }, [removed]);

  async function create(request: MealRequest) {
    const signature = signatureOf(request);
    const stop = new AbortController();
    let ready = 0;
    const since = Date.now();
    const seconds = () => Math.round((Date.now() - since) / 1000);
    let firstAfter = 0;
    setMaking({ stop, ready, count: settings.mealCount, names: [], since });
    setFailure(null);
    try {
      const goal = { ranges: request.ranges, basis: request.basis };
      const result = await planner.createMeals(request, (made) => {
        const meal = { ...made, goal };
        // Earlier meals make place when the first new one is there.
        const first = ready++ === 0;
        if (first) firstAfter = seconds();
        setResults((old) => ({ signature, meals: first || !old ? [meal] : [...old.meals, meal] }));
        setMaking((m) => m && { ...m, ready });
      }, stop.signal, (names) => setMaking((m) => m && { ...m, names }));
      if (ready && !stop.signal.aborted) setLastRun({ first: firstAfter, total: seconds() });
      if (!result.ok) {
        setResults(null);
        setFailure(result);
      }
    } catch (error) {
      // Earlier meals stay: they are still good to cook.
      setFailure({ reason: 'error', text: failureKey(error) });
    }
    setMaking(null);
  }

  /** Changes a meal everywhere it is shown, and in the account when it is saved. */
  function patchMeal(id: string, patch: (meal: Meal) => Meal) {
    const put = (list: Meal[]) => list.map((m) => (m.id === id ? patch(m) : m));
    setResults((r) => r && { ...r, meals: put(r.meals) });
    setPage((m) => (m?.id === id ? patch(m) : m));
    setSaved(put);
    const kept = savedNow.current.find((m) => m.id === id);
    if (kept) void store.current?.saveMeal(patch(kept), Date.now());
  }

  function changeMeal(old: Meal, next: Meal) {
    // An example has no one to write new steps.
    const meal = planner.isExample && !next.steps.length ? { ...next, steps: old.steps } : next;
    const done = progress[old.id] ?? 0;
    const setDone = (n: number) => setProgressAll((p) => ({ ...p, [old.id]: n }));
    if (!meal.steps.length) setDone(0);
    patchMeal(old.id, () => meal);
    setRemoved({ text: 'mealChanged', undo: () => { patchMeal(old.id, () => old); setDone(done); } });
  }

  async function needSteps(meal: Meal) {
    // Steps for an earlier version of the recipe are of no use to a changed one.
    const recipe = (m: Meal) => JSON.stringify([m.ingredients, m.seasonings]);
    const busy = writing.current.get(meal.id);
    if (meal.steps.length || (busy && recipe(busy) === recipe(meal))) return;
    writing.current.set(meal.id, meal);
    const current = () => writing.current.get(meal.id) === meal;
    const show = (draft: Draft) => current() && setDrafts((d) => ({ ...d, [meal.id]: draft }));
    show({ steps: [] });
    try {
      const steps = await planner.writeSteps(meal, settings, (draft) => show({ steps: draft }));
      patchMeal(meal.id, (m) => (recipe(m) === recipe(meal) ? { ...m, steps } : m));
    } catch (error) {
      show({ steps: [], error: failureKey(error) });
    }
    if (current()) writing.current.delete(meal.id);
  }

  const app: AppContext = {
    t, lang, settings, progress, drafts,
    needSteps: (meal) => void needSteps(meal),
    isSaved: (id) => saved.some((m) => m.id === id),
    toggleSaved: (meal) => {
      const index = saved.findIndex((m) => m.id === meal.id);
      setSaved(index < 0 ? [meal, ...saved] : saved.filter((m) => m.id !== meal.id));
      setNotKept(false);
      void (index < 0 ? store.current?.saveMeal(meal, Date.now()) : store.current?.removeMeal(meal.id));
      setRemoved(index < 0 ? null : {
        text: 'mealRemoved',
        undo: () => {
          setSaved((list) => [...list.slice(0, index), meal, ...list.slice(index)]);
          void store.current?.saveMeal(meal, Date.now());
        },
      });
      // A saved meal is complete, so it can be cooked later without Claude.
      if (index < 0) void needSteps(meal);
    },
    openMeal: (meal) => {
      listScroll.current = window.scrollY;
      setRemoved(null);
      setPage(meal);
    },
    setProgress: (id, done) => setProgressAll((p) => ({ ...p, [id]: done })),
  };

  // The ranges that would let the closest meal in, offered when none fitted.
  const wider = failure?.reason === 'range' && !making ? including(ranges, failure.nearest) : null;
  const widened = failure?.reason === 'range' ? misses(failure.nearest, ranges) : [];
  const waiting = making !== null && making.ready === 0;
  const shown = results && !waiting ? (open.meals ? results.meals : results.meals.slice(0, 1)) : [];

  return (
    <Context.Provider value={app}>
      {!page && <NavTitle key={tab} text={t(tab)} />}
      {!page && (
        <header className="top">
          <h1>{t(tab)}</h1>
          {planner.isExample && <p>{t('example')}</p>}
        </header>
      )}
      <main>
        {notKept && <p className="notice" role="alert">{t('notKept')}</p>}
        {page && <Recipe key={page.id} meal={page} planner={planner} back={t(tab)} onBack={() => { setRemoved(null); setPage(null); }} onChange={(next) => changeMeal(page, next)} />}
        {!page && tab === 'recipes' && (
          <>
            <Ingredients planner={planner} items={ingredients} open={open.ingredients} onToggle={toggle('ingredients')}
              onSave={(item) => setIngredients((list) => (list.some((i) => i.id === item.id) ? list.map((i) => (i.id === item.id ? item : i)) : [...list, item]))}
              onRemove={(id) => setIngredients((list) => list.filter((i) => i.id !== id))} />
            <Sliders complexity={complexity} spice={spice} ranges={ranges} floor={floor} ingredients={ingredients} basis={basis} servings={servings} open={open.sliders} onToggle={toggle('sliders')}
              tip={widthTip}
              onRange={(macro, range) => {
                setChoice({ ...choice, [macro]: range });
                if (!isNarrow(range)) setWidthTip(false);
              }}
              onComplexity={(value) => setPortion((p) => ({ ...p, complexity: value }))}
              onSpice={(value) => setPortion((p) => ({ ...p, spice: value }))}
              onServings={(n) => setPortion((p) => ({ ...p, servings: n }))}
              onBasis={(next) => {
                if (next === basis) return;
                setChoice(convertBasis(choice, next, servings));
                setPortion((p) => ({ ...p, basis: next }));
              }} />
            <div className="create">
              {making
                ? <button type="button" className="button glass" onClick={() => making.stop.abort()}><span className="spinner" />{t('stop')}</button>
                : <button type="button" className="button primary" onClick={() => void create(request)}>{t('create')}</button>}
            </div>
            <div ref={mealsRef} className="meals-anchor" />
            <Section plain title={t('meals')} count={results?.meals.length} open={open.meals} onToggle={toggle('meals')}>
              <div aria-live="polite">
                {failure && <p className="card error">{failureText(failure, t, lang)}</p>}
                {wider && widened.length > 0 && (
                  <button type="button" className="card row-button" onClick={() => {
                    setChoice({ ...choice, ...Object.fromEntries(widened.map((m) => [m, wider[m]])) });
                    void create({ ...request, ranges: wider });
                  }}>{t('widen', { x: widened.map((m) => `${t(m)} ${rangeText(wider[m], t)}`).join(', ') })}</button>
                )}
                {!failure && !results && !making && <p className="card hint">{t('noMeals')}</p>}
                {results && !making && results.signature !== signature && <p className="footnote">{t('stale')}</p>}
                {making && <p className="sr">{t('writing')}</p>}
              </div>
              {making && <Waiting key={making.since} since={making.since} thinking={!making.ready && !making.names.length} />}
              {shown.map((meal) => <MealCard key={meal.id} meal={meal} />)}
              {making && Array.from({ length: Math.max(0, (open.meals ? making.count : 1) - making.ready) }, (_, n) => (
                <div key={n} className="card meal-wait"><i />{making.names[n]
                  ? <span><strong>{making.names[n]}</strong>{t('beingWritten')}</span>
                  : <span aria-hidden="true"><b /><b /></span>}</div>
              ))}
            </Section>
          </>
        )}
        {!page && tab === 'saved' && (saved.length
          ? saved.map((meal) => <MealCard key={meal.id} meal={meal} />)
          : <div className="empty"><Icon name="saved" /><p>{t('noSaved')}</p></div>)}
        {!page && tab === 'settings' && <SettingsTab code={code} onCode={setCode} inClaude={IN_CLAUDE} lastRun={lastRun} model={model} keptOnline={keptOnline}
          onChange={(patch) => {
            const next = { ...settings, ...patch };
            setSettings(next);
            // A new starting value applies right away, instead of an earlier choice next to the sliders.
            if (patch.complexity !== undefined) setPortion((p) => ({ ...p, complexity: null }));
            if (patch.spice !== undefined) setPortion((p) => ({ ...p, spice: null }));
            setNotKept(false);
            void store.current?.saveSettings(next);
          }}
          onDelete={async () => {
            if (!store.current || await store.current.clear()) onDelete();
          }} />}
      </main>
      {removed && (
        <div className="toast" role="status">
          {t(removed.text)}
          <button type="button" onClick={() => { removed.undo(); setRemoved(null); }}>{t('undo')}</button>
        </div>
      )}
      <nav className="tabs">
        {TABS.map((name) => (
          <button key={name} type="button" aria-current={tab === name ? 'page' : undefined} onClick={() => { listScroll.current = 0; setPage(null); setTab(name); }}>
            <Icon name={name} filled={tab === name} /><span>{t(name)}</span>
          </button>
        ))}
      </nav>
    </Context.Provider>
  );
}

/** The small title that appears in the bar once the large one has scrolled away. */
function NavTitle({ text }: { text: string }) {
  const [small, setSmall] = useState(false);
  useEffect(() => {
    const update = () => setSmall(window.scrollY > 44);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);
  return <div className={`navbar${small ? ' small' : ''}`} aria-hidden="true">{text}</div>;
}

function failureText(failure: Failure, t: AppContext['t'], lang: Settings['lang']): string {
  switch (failure.reason) {
    case 'range': return t(failure.suggest === 'higher' ? 'higherFail' : 'lowerFail', { x: t(failure.macro) });
    case 'conflict': return t('conflictFail', { x: inLang(failure.name, lang) });
    case 'error': return t(failure.text);
    case 'filters': return t('filterFail');
  }
}
