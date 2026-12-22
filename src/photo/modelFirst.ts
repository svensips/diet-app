import type { PhotoResult, Planner } from '../services/planner';
import { toResult, type Recognise } from './recogniser';

/** How long a photo waits for the model, which still has to be downloaded the first time. */
const PATIENCE = 6000;

/** The app's own model reads a single photo when it is sure. Claude reads everything else. */
export const modelFirst = (planner: Planner, load: () => Promise<Recognise>, patience = PATIENCE): Planner => ({
  ...planner,
  async readPhoto(images, askClaude) {
    // An extra photo is usually a label or a closer look, which the model cannot use.
    if (!askClaude && images.length === 1) {
      const own = await Promise.race([
        load().then((recognise) => recognise(images[0]!)).then(toResult).catch(() => null),
        new Promise<PhotoResult | null>((done) => setTimeout(done, patience, null)),
      ]);
      if (own) return own;
    }
    return planner.readPhoto(images);
  },
});
