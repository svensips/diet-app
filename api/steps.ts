import { endpoint } from '../server/http.js';
import { writeSteps } from '../src/planning/meals.js';
import { StepsRequest } from '../src/planning/schemas.js';

export const POST = endpoint(StepsRequest, ({ write }, input) => writeSteps(write, input, () => {}));
