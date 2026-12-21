import { useState } from 'react';
import { useApp } from '../context';
import { ALLERGENS, EQUIPMENT, type Diet, type Settings } from '../domain/types';
import { failureKey, type Key } from '../i18n';
import { checkCode } from '../services/claudePlanner';
import { Counter, Icon, Levels, Segmented } from './parts';

const DIETS: Diet[] = ['everything', 'pescatarian', 'vegetarian', 'vegan'];
const TIMES = [0, 15, 30, 45, 60];

const flip = <T,>(list: T[], item: T) => (list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);

/** Seconds until the first and the last meal. */
export interface LastRun { first: number; total: number }

export function SettingsTab({ onChange, onDelete, code, onCode, inClaude, keptOnline, lastRun, model }: {
  onChange: (patch: Partial<Settings>) => void;
  onDelete: () => void;
  code: string;
  onCode: (code: string) => void;
  /** Opened inside Claude, so no access code is needed. */
  inClaude: boolean;
  keptOnline: boolean;
  lastRun: LastRun | null;
  /** The model that wrote last, or null when Claude used another one than asked. */
  model: string | null | undefined;
}) {
  const { t, settings } = useApp();
  const [avoid, setAvoid] = useState('');
  const [sure, setSure] = useState(false);

  return (
    <div className="settings">
      <section>
        <h2>{t('general')}</h2>
        <div className="card list">
        <Segmented label={t('language')} value={settings.lang} onChange={(lang) => onChange({ lang })}
          options={[{ value: 'nl', label: 'Nederlands' }, { value: 'en', label: 'English' }]} />
        <Segmented label={t('appearance')} value={settings.appearance} onChange={(appearance) => onChange({ appearance })}
          options={[{ value: 'system', label: t('system') }, { value: 'light', label: t('light') }, { value: 'dark', label: t('dark') }]} />
        </div>
      </section>

      {inClaude ? (
        <section>
          <h2>{t('connection')}</h2>
          <div className="card list">
            <Segmented label={t('speed')} value={settings.speed} onChange={(speed) => onChange({ speed })}
              options={[{ value: 'normal', label: t('normal') }, { value: 'fastest', label: t('fastest') }]} />
          </div>
          <p className="footnote">
            {t('speedNote')}
            {lastRun && ` ${t('lastRun', { first: lastRun.first, total: lastRun.total })}`}
            {model && ` ${t('lastModel', { x: model.replace(/^claude-(\w)(\w*)-(\d+)-(\d+).*$/, (_, a: string, b: string, n: string, m: string) => `Claude ${a.toUpperCase()}${b} ${n}.${m}`) })}`}
            {model === null && ` ${t('otherModel')}`}
          </p>
          <p className="footnote">{t('account')}</p>
        </section>
      ) : <Connection code={code} onCode={onCode} />}

      <section>
        <h2>{t('newMeals')}</h2>
        <div className="card list">
        <Counter label={t('mealCount')} value={settings.mealCount} min={1} max={5} onChange={(mealCount) => onChange({ mealCount })} />
        <Counter label={t('defaultServings')} value={settings.servings} min={1} max={8} onChange={(servings) => onChange({ servings })} />
        <Levels complexity={settings.complexity} spice={settings.spice} onComplexity={(complexity) => onChange({ complexity })} onSpice={(spice) => onChange({ spice })} />
        <Segmented label={t('defaultBasis')} value={settings.basis} onChange={(basis) => onChange({ basis })}
          options={[{ value: 'serving', label: t('perServing') }, { value: 'recipe', label: t('perRecipe') }]} />
        <label className="row">
          <span>{t('maxTime')}</span>
          <select id="max-time" value={settings.maxMinutes} onChange={(e) => onChange({ maxMinutes: Number(e.target.value) })}>
            {TIMES.map((m) => <option key={m} value={m}>{m ? `${m} ${t('min')}` : t('noLimit')}</option>)}
          </select>
        </label>
        </div>
        <p className="footnote">{t('levelsNote')}</p>
      </section>

      <section>
        <h2>{t('food')}</h2>
        <div className="card list">
        <label className="row">
          <span>{t('diet')}</span>
          <select id="diet" value={settings.diet} onChange={(e) => onChange({ diet: e.target.value as Diet })}>
            {DIETS.map((d) => <option key={d} value={d}>{t(d)}</option>)}
          </select>
        </label>
        <Checks label={t('allergies')} options={ALLERGENS} value={settings.allergies} onChange={(allergies) => onChange({ allergies })} />
        </div>
        <p className="footnote">{t('allergyNote')}</p>
        <div className="card list">
        <form className="never" onSubmit={(e) => {
          e.preventDefault();
          const name = avoid.trim();
          if (name && !settings.neverUse.includes(name)) onChange({ neverUse: [...settings.neverUse, name] });
          setAvoid('');
        }}>
          <label className="field">
            <span>{t('neverUse')}</span>
            <input id="never-use" type="text" autoComplete="off" placeholder={t('neverUseHint')} value={avoid} onChange={(e) => setAvoid(e.target.value)} />
          </label>
          <button type="submit" className="button">{t('add')}</button>
        </form>
        {settings.neverUse.length > 0 && (
          <ul className="chips">
            {settings.neverUse.map((name) => (
              <li key={name}>
                <button type="button" className="chip avoid-specific" aria-label={`${t('remove')}: ${name}`}
                  onClick={() => onChange({ neverUse: flip(settings.neverUse, name) })}>
                  <em>{t('no')}</em><span>{name}</span><Icon name="close" />
                </button>
              </li>
            ))}
          </ul>
        )}
        </div>
      </section>

      <section>
        <h2>{t('kitchen')}</h2>
        <div className="card list">
        <Checks label={t('equipment')} options={EQUIPMENT} value={settings.equipment} onChange={(equipment) => onChange({ equipment })} />
        <label className="row">
          <span>{t('keepAwake')}</span>
          <input id="keep-awake" type="checkbox" className="switch" checked={settings.keepAwake} onChange={(e) => onChange({ keepAwake: e.target.checked })} />
        </label>
        </div>
      </section>

      <section>
        <h2>{t('data')}</h2>
        <button type="button" className="card row-button danger" onClick={() => (sure ? onDelete() : setSure(true))} onBlur={() => setSure(false)}>
          {t(sure ? 'deleteSure' : 'deleteAll')}
        </button>
        <p className="footnote">{t(keptOnline ? 'accountData' : 'dataNote')}</p>
      </section>
    </div>
  );
}

function Connection({ code, onCode }: { code: string; onCode: (code: string) => void }) {
  const { t } = useApp();
  const [typed, setTyped] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<Key | null>(null);
  return (
    <section>
      <h2>{t('connection')}</h2>
      <p className="footnote">{t(code ? 'connected' : 'notConnected')}</p>
      {code ? <button type="button" className="card row-button" onClick={() => onCode('')}>{t('disconnect')}</button> : (
        <form className="card never" onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          setError(null);
          try {
            await checkCode(typed.trim());
            onCode(typed.trim());
          } catch (err) {
            setError(failureKey(err));
          }
          setBusy(false);
        }}>
          <label className="field">
            <span>{t('accessCode')}</span>
            <input id="access-code" type="password" autoComplete="current-password" required value={typed} onChange={(e) => setTyped(e.target.value)} />
          </label>
          <button type="submit" className="button" disabled={busy}>{t(busy ? 'connecting' : 'connect')}</button>
        </form>
      )}
      {error && <p className="error" role="alert">{t(error)}</p>}
    </section>
  );
}

function Checks<T extends (typeof ALLERGENS)[number] | (typeof EQUIPMENT)[number]>(props: {
  label: string; options: readonly T[]; value: T[]; onChange: (value: T[]) => void;
}) {
  const { t } = useApp();
  return (
    <fieldset className="checks">
      <legend>{props.label}</legend>
      {props.options.map((o) => (
        <label key={o}>
          <input type="checkbox" checked={props.value.includes(o)} onChange={() => props.onChange(flip(props.value, o))} />
          <span>{t(o)}</span>
        </label>
      ))}
    </fieldset>
  );
}
