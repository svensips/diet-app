import { useCallback, useState } from 'react';

// Keys carry a user id so that saved data can move to real accounts later.
const USER = 'local';
const PREFIX = `diet-app/1/${USER}/`;

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    return raw === null ? fallback : (JSON.parse(raw) as T);
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    // Private browsing or full storage: the app keeps working for this visit.
  }
}

/** useState that survives closing the app. */
export function useStored<T>(key: string, fallback: T): [T, (next: T | ((old: T) => T)) => void] {
  const [value, setValue] = useState<T>(() => read(key, fallback));
  const set = useCallback((next: T | ((old: T) => T)) => {
    setValue((old) => {
      const result = typeof next === 'function' ? (next as (old: T) => T)(old) : next;
      write(key, result);
      return result;
    });
  }, [key]);
  return [value, set];
}

export function clearStored() {
  try {
    Object.keys(localStorage).filter((k) => k.startsWith(PREFIX)).forEach((k) => localStorage.removeItem(k));
  } catch {
    // Nothing was stored.
  }
}
