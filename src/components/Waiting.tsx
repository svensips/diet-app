import { useEffect, useState } from 'react';
import { useApp } from '../context';

/** Shows that Claude is still busy, and for how long. */
export function Waiting({ since, thinking }: { since: number; thinking: boolean }) {
  const { t } = useApp();
  const [now, setNow] = useState(since);
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <p className="footnote waiting-line">
      <span className="spinner" />{t(thinking ? 'thinking' : 'cooking')}
      <time aria-hidden="true">{Math.max(0, Math.round((now - since) / 1000))} s</time>
    </p>
  );
}
