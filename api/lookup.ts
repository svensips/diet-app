import { endpoint } from '../server/http.js';
import { lookup } from '../server/ingredients.js';
import { LookupRequest } from '../server/schemas.js';

export const POST = endpoint(LookupRequest, lookup);
