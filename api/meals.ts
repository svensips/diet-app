import { endpoint } from '../server/http.js';
import { createMeals } from '../src/planning/meals.js';
import { MealsRequest } from '../src/planning/schemas.js';

export const POST = endpoint(MealsRequest, ({ write }, input) => createMeals(write, input, () => {}));
