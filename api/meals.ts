import { endpoint } from '../server/http.js';
import { createMeals } from '../server/meals.js';
import { MealsRequest } from '../server/schemas.js';

export const POST = endpoint(MealsRequest, (ask, input) => createMeals(ask, input));
