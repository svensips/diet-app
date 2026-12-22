import { createContext, useContext } from 'react';
import type { Lang, Meal, Settings } from './domain/types';
import type { Translate } from './i18n';

export interface AppContext {
  t: Translate;
  lang: Lang;
  settings: Settings;
  isSaved: (id: string) => boolean;
  toggleSaved: (meal: Meal) => void;
  /** Shows the recipe on its own page. */
  openMeal: (meal: Meal) => void;
  /** Finished steps per meal. */
  progress: Record<string, number>;
  setProgress: (id: string, done: number) => void;
}

export const Context = createContext<AppContext | null>(null);

export function useApp(): AppContext {
  const value = useContext(Context);
  if (!value) throw new Error('useApp needs the app context');
  return value;
}
