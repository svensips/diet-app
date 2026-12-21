import { endpoint } from '../server/http.js';
import { lookup } from '../src/planning/ingredients.js';
import { LookupRequest } from '../src/planning/schemas.js';

export const POST = endpoint(LookupRequest, ({ ask }, input) => lookup(ask, input));
