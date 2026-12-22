import { PlannerError, type Helper, type PhotoResult } from '../services/planner';
import { toResult, type Recognise } from './recogniser';

/** How long Claude waits for the model, which still has to be downloaded the first time. */
const PATIENCE = 6000;

/** The app's own model reads a single photo when it is sure. Claude reads everything else, when there is a connection. */
export const modelFirst = (load: () => Promise<Recognise>, claude: Pick<Helper, 'readPhoto'> | null, patience = PATIENCE): Helper['readPhoto'] =>
  async (images, askClaude) => {
    // An extra photo is usually a label or a closer look, which the model cannot use.
    if (!askClaude && images.length === 1) {
      const reading = load().then((recognise) => recognise(images[0]!)).then(toResult).catch(() => null);
      const own = await (claude
        ? Promise.race([reading, new Promise<PhotoResult | null>((done) => setTimeout(done, patience, null))])
        : reading);
      if (own) return { ...own, canAskClaude: claude !== null };
    }
    if (!claude) throw new PlannerError('no_photos');
    return claude.readPhoto(images);
  };
