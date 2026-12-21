import type { Meal, Settings } from '../domain/types';
import { use, type Collection, type Snapshot } from './runtime';

export interface Kept {
  settings: Partial<Settings> | null;
  saved: Meal[];
}

const SETTINGS = 'settings';
const MEAL = 'meal-';

/** Meal ids may hold characters that a storage path does not allow. */
export const mealDoc = (id: string) => MEAL + id.replace(/[^\w.~:@+-]/g, '_').slice(0, 180);

export function readDocs(docs: Snapshot[]): Kept {
  const meals: { meal: Meal; savedAt: number }[] = [];
  let settings: Kept['settings'] = null;
  for (const doc of docs) {
    const data = doc.data();
    if (!data) continue;
    if (doc.id === SETTINGS) settings = data.value as Partial<Settings>;
    else if (doc.id.startsWith(MEAL)) meals.push({ meal: data.meal as Meal, savedAt: Number(data.savedAt) || 0 });
  }
  return { settings, saved: meals.sort((a, b) => b.savedAt - a.savedAt).map((m) => m.meal) };
}

/**
 * Keeps saved meals and settings with the page, in the part that only this person can read.
 * Writes run one after another. While any is running, incoming data waits, so an older
 * state never replaces a newer tap.
 */
export class AccountStore {
  private tail: Promise<unknown> = Promise.resolve();
  private pending = 0;
  private latest: Kept | null = null;
  private stop: () => void;

  private constructor(private docs: Collection, private onChange: (kept: Kept, store: AccountStore) => void, private onProblem: () => void) {
    this.stop = docs.onSnapshot((snap) => {
      if (snap.metadata.fromCache) return;
      this.latest = readDocs(snap.docs);
      this.deliver();
    }, onProblem);
  }

  /** Null when this view cannot keep data for the person, for example when signed out. */
  static async open(onChange: (kept: Kept, store: AccountStore) => void, onProblem: () => void): Promise<AccountStore | null> {
    const [db, user] = await Promise.all([use('db'), use('user')]);
    const id = await user?.id();
    return db && id ? new AccountStore(db.collection(`data/users/${id}`), onChange, onProblem) : null;
  }

  close() { this.stop(); }

  saveMeal(meal: Meal, savedAt: number) { return this.write((d) => d.doc(mealDoc(meal.id)).set({ meal: { ...meal }, savedAt })); }
  removeMeal(id: string) { return this.write((d) => d.doc(mealDoc(id)).delete()); }
  saveSettings(settings: Settings) { return this.write((d) => d.doc(SETTINGS).set({ value: { ...settings } })); }
  clear() {
    return this.write(async (d) => {
      for (const doc of (await d.get()).docs) await d.doc(doc.id).delete();
    });
  }

  private write(run: (docs: Collection) => Promise<void>): Promise<boolean> {
    this.pending++;
    const done = this.tail.then(() => run(this.docs)).then(() => true, () => { this.onProblem(); return false; });
    this.tail = done.then(() => { this.pending--; this.deliver(); });
    return done;
  }

  private deliver() {
    if (this.pending === 0 && this.latest) this.onChange(this.latest, this);
  }
}
