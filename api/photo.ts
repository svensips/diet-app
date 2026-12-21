import { endpoint } from '../server/http.js';
import { readPhoto } from '../server/ingredients.js';
import { PhotoRequest } from '../server/schemas.js';

export const POST = endpoint(PhotoRequest, readPhoto);
