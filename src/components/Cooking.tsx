import { useEffect, useRef, useState } from 'react';
import { useApp } from '../context';
import type { Meal } from '../domain/types';
import { inLang } from '../i18n';
import { Icon } from './parts';

/** Keeps the phone awake while a recipe is open, where the browser allows it. */
function useWakeLock(active: boolean) {
  useEffect(() => {
    if (!active || !('wakeLock' in navigator)) return;
    let lock: WakeLockSentinel | null = null;
    let ended = false;
    const request = async () => {
      if (document.visibilityState !== 'visible') return;
      try {
        lock = await navigator.wakeLock.request('screen');
        if (ended) void lock.release();
      } catch {
        // Low battery or not allowed: cooking works without it.
      }
    };
    void request();
    // The phone drops the lock whenever the app goes to the background.
    document.addEventListener('visibilitychange', request);
    return () => {
      ended = true;
      document.removeEventListener('visibilitychange', request);
      void lock?.release();
    };
  }, [active]);
}

function Timer({ minutes }: { minutes: number }) {
  const { t } = useApp();
  const [end, setEnd] = useState<number | null>(null);
  const [now, setNow] = useState(0);
  const audio = useRef<AudioContext | null>(null);
  const left = end === null ? 0 : Math.max(0, Math.ceil((end - now) / 1000));
  const running = end !== null && left > 0;

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(id);
  }, [running]);

  useEffect(() => {
    const ctx = audio.current;
    if (end === null || running || !ctx) return;
    for (const at of [0, 0.4, 0.8]) {
      const tone = ctx.createOscillator();
      tone.frequency.value = 880;
      tone.connect(ctx.destination);
      tone.start(ctx.currentTime + at);
      tone.stop(ctx.currentTime + at + 0.2);
    }
  }, [end, running]);

  useEffect(() => () => { void audio.current?.close(); }, []);

  if (end === null) {
    return (
      <button type="button" className="button tinted" onClick={() => {
        // Phones only allow sound that a tap has started.
        try { audio.current ??= new AudioContext(); } catch { audio.current = null; }
        setNow(Date.now());
        setEnd(Date.now() + minutes * 60_000);
      }}><Icon name="clock" />{t('startTimer', { x: minutes })}</button>
    );
  }
  return (
    <button type="button" className={`button tinted timer${running ? '' : ' up'}`} aria-label={t('stopTimer')} onClick={() => setEnd(null)}>
      {running ? `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}` : t('timeUp')}<Icon name="close" />
    </button>
  );
}

export function Cooking({ meal }: { meal: Meal }) {
  const { t, lang, settings, progress, setProgress, drafts, needSteps } = useApp();
  const ready = meal.steps.length > 0;
  const draft = drafts[meal.id];
  const steps = ready ? meal.steps : draft?.steps ?? [];
  const total = steps.length;
  const done = Math.min(progress[meal.id] ?? 0, total);
  const go = (n: number) => setProgress(meal.id, n);
  useWakeLock(settings.keepAwake && ready && done < total);

  return (
    <div className="cooking">
      <h2>{t('steps')} {ready && <small>{done < total ? t('stepOf', { a: done + 1, b: total }) : t('finished')}</small>}</h2>
      {ready && <div className="bar" aria-hidden="true"><span style={{ width: `${(done / total) * 100}%` }} /></div>}
      <ol>
        {steps.map((step, i) => {
          const now = ready && i === done;
          return (
            <li key={i} className={i < done ? 'past' : now ? 'now' : undefined} aria-current={now ? 'step' : undefined}>
              <span className="tick">{i < done ? <Icon name="check" /> : i + 1}</span>
              <div>
                <p>{inLang(step.text, lang)}</p>
                {now && (
                  <div className="buttons">
                    <button type="button" className="button primary" onClick={() => go(done + 1)}>{t(i === total - 1 ? 'finish' : 'done')}</button>
                    {step.timerMinutes && <Timer minutes={step.timerMinutes} />}
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ol>
      {!ready && !draft?.error && <p className="hint waiting" role="status"><span className="spinner" />{t('writingSteps')}</p>}
      {!ready && draft?.error && (
        <>
          <p className="error" role="alert">{t(draft.error)}</p>
          <button type="button" className="button" onClick={() => needSteps(meal)}>{t('retry')}</button>
        </>
      )}
      {done > 0 && (
        <div className="buttons">
          <button type="button" className="button quiet" onClick={() => go(done - 1)}>{t('back')}</button>
          {done === total && <button type="button" className="button quiet" onClick={() => go(0)}>{t('restart')}</button>}
        </div>
      )}
    </div>
  );
}
