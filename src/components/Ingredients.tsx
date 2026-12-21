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

type Photo = { state: 'reading'; image: string } | { state: 'ready'; image: string; thumb: string; result: PhotoResult } | { state: 'failed'; reason: Key };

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

  async function readFile(file: File) {
    const run = ++latest.current;
    let image: string;
    let thumb: string;
    try {
      [image, thumb] = await Promise.all([shrink(file, 1280), shrink(file, 96)]);
    } catch {
      if (run === latest.current) setPhoto({ state: 'failed', reason: 'photoFailed' });
      return;
    }
    try {
      if (run !== latest.current) return;
      setPhoto({ state: 'reading', image });
      const result = await props.planner.readPhoto(image);
      if (run === latest.current) setPhoto({ state: 'ready', image, thumb, result });
    } catch (error) {
      if (run === latest.current) setPhoto({ state: 'failed', reason: failureKey(error) });
    }
  }
  const closePhoto = () => { latest.current++; setPhoto(null); };
  const save = (item: Ingredient) => { props.onSave(item); setEditing(null); closePhoto(); };

  return (
    <Section title={t('ingredients')} count={props.items.length} open={props.open} onToggle={props.onToggle}>
      {props.items.length === 0 ? <p className="hint">{t('noIngredients')}</p> : (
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
      <div className="buttons">
        <button type="button" className="button" onClick={() => setEditing('new')}><Icon name="plus" />{t('addIngredient')}</button>
        <label className="button">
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
        <PhotoSheet planner={props.planner} image={photo.image} thumb={photo.thumb} result={photo.result} onSave={save} onClose={closePhoto} />
      )}
      {(photo?.state === 'reading' || photo?.state === 'failed') && (
        <Sheet title={t('photo')} onClose={closePhoto}>
          {photo.state === 'reading' && <img className="photo" src={photo.image} alt="" />}
          <p role="status">{t(photo.state === 'reading' ? 'reading' : photo.reason)}</p>
        </Sheet>
      )}
    </Section>
  );
}
