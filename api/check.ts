import { z } from 'zod';
import { endpoint } from '../server/http.js';

/** Lets the app test an access code without spending Claude credit. */
export const POST = endpoint(z.object({}), async () => ({ ok: true }));
