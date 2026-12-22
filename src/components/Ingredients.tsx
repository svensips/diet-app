import { useRef, useState } from 'react';
import { useApp } from '../context';
import type { Ingredient } from '../domain/types';
import { failureKey, inLang, type Key } from '../i18n';
import { shrink } from '../image';
import type { PhotoResult, Planner } from '../services/planner';
import { IngredientSheet } from './IngredientSheet';
import { Icon, Section, Sheet } from './parts';
import { PhotoSheet } from './PhotoSheet';

export const chipClass = (i: Pick<Ingredient, 'kind' | 'wanted'>) => `chip ${i.wanted ? 'want' : 'avoid'}-${i.kind}`;

type Photo = { state: 'reading'; images: string[] } | { state: 'ready'; images: string[]; thumb: string; result: PhotoResult; error?: Key } | { state: 'failed'; reason: Key };

export function Ingredients(props: {
  planner: Planner;
  items: Ingredient[];
  open: boolean;
  onToggle: () => void;
  onSave: (item: Ingredient) => void;
  onRemove: (id: string) => void;
}) {
  const { t, lang } = useApp();
  const [editing, setEditing] = useState<Ingredient | 'new' | null>(null);
  const [photo, setPhoto] = useState<Photo | null>(null);
  const latest = useRef(0);

  /** Claude takes a second look at a photo the app's own model has read. */
  async function askClaude(before: Extract<Photo, { state: 'ready' }>) {
    const run = ++latest.current;
    setPhoto({ state: 'reading', images: before.images });
    try {
      const result = await props.planner.readPhoto(before.images, true);
      if (run === latest.current) setPhoto({ ...before, result });
    } catch (error) {
      if (run === latest.current) setPhoto({ ...before, error: failureKey(error) });
    }
  }

  /** With `before`, this is an extra photo of the same ingredient. */
  async function readFile(file: File, before?: Extract<Photo, { state: 'ready' }>) {
    const run = ++latest.current;
    let images: string[];
    let thumb: string;
    const fail = (reason: Key) => {
      // What was already read stays when an extra photo does not work.
      if (run === latest.current) setPhoto(before ? { ...before, error: reason } : { state: 'failed', reason });
    };
    try {
      const [image, small] = await Promise.all([shrink(file, 1280), shrink(file, 96)]);
      images = [...(before?.images ?? []), image];
      thumb = before?.thumb ?? small;
    } catch {
      fail('photoFailed');
      return;
    }
    try {
      if (run !== latest.current) return;
      setPhoto({ state: 'reading', images });
      const result = await props.planner.readPhoto(images);
      if (run === latest.current) setPhoto({ state: 'ready', images, thumb, result });
    } catch (error) {
      fail(failureKey(error));
    }
  }
  const closePhoto = () => { latest.current++; setPhoto(null); };
  const save = (item: Ingredient) => { props.onSave(item); setEditing(null); closePhoto(); };

  return (
    <Section title={t('ingredients')} count={props.items.length} open={props.open} onToggle={props.onToggle}>
      {props.items.length === 0 ? <p className="hint pad">{t('noIngredients')}</p> : (
        <ul className={`chips${props.open ? '' : ' one-line'}`}>
          {props.items.map((item) => (
            <li key={item.id}>
              <button type="button" className={chipClass(item)} onClick={() => setEditing(item)}>
                {item.thumb && <img src={item.thumb} alt="" />}
                {!item.wanted && <em>{t('no')}</em>}
                {item.wanted && item.kind === 'generic' && <em>{t('any')}</em>}
                <span>{inLang(item.name, lang)}</span>
                {item.wanted && <b>{item.grams} g</b>}
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="actions">
        <button type="button" onClick={() => setEditing('new')}><Icon name="plus" />{t('addIngredient')}</button>
        <label>
          <Icon name="camera" />{t('photo')}
          <input id="photo-input" className="sr" type="file" accept="image/*" onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = '';
            if (file) void readFile(file);
          }} />
        </label>
      </div>

      {editing && (
        <IngredientSheet planner={props.planner} item={editing === 'new' ? null : editing} onSave={save}
          onClose={() => setEditing(null)} onRemove={(id) => { props.onRemove(id); setEditing(null); }} />
      )}
      {photo?.state === 'ready' && (
        <PhotoSheet planner={props.planner} images={photo.images} thumb={photo.thumb} result={photo.result} error={photo.error}
          onMore={(file) => void readFile(file, photo)} onAskClaude={() => void askClaude(photo)} onSave={save} onClose={closePhoto} />
      )}
      {(photo?.state === 'reading' || photo?.state === 'failed') && (
        <Sheet title={t('photo')} onClose={closePhoto}>
          {photo.state === 'reading' && <img className="photo" src={photo.images.at(-1)} alt="" />}
          <p role="status" className={photo.state === 'reading' ? 'hint waiting' : undefined}>{photo.state === 'reading' && <span className="spinner" />}{t(photo.state === 'reading' ? 'reading' : photo.reason)}</p>
        </Sheet>
      )}
    </Section>
  );
}
