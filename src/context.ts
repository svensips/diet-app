import { createContext, useContext } from 'react';
import type { Lang, Meal, Settings, Step } from './domain/types';
import type { Key, Translate } from './i18n';

/** Steps that are being written, or the reason that failed. */
export interface Draft {
  steps: Step[];
  error?: Key;
}

export interface AppContext {
  t: Translate;
  lang: Lang;
  settings: Settings;
  isSaved: (id: string) => boolean;
  toggleSaved: (meal: Meal) => void;
  /** Shows the recipe on its own page. */
  openMeal: (meal: Meal) => void;
  drafts: Record<string, Draft>;
  /** Has the steps written if the meal has none yet. */
  needSteps: (meal: Meal) => void;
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
