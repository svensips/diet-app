import { endpoint } from '../server/http.js';
import { readPhoto } from '../src/planning/ingredients.js';
import { PhotoRequest } from '../src/planning/schemas.js';

export const POST = endpoint(PhotoRequest, ({ ask }, input) => readPhoto(ask, input));
