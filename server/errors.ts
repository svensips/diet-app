import type { ErrorCode } from '../src/services/planner.js';

const STATUS: Record<ErrorCode, number> = {
  unauthorized: 401, not_configured: 503, bad_request: 400, not_food: 422, busy: 503, refused: 422, failed: 502,
};

/** A failure the app can explain to the user. */
export class PlannerFailure extends Error {
  readonly status: number;
  constructor(readonly code: ErrorCode) {
    super(code);
    this.status = STATUS[code];
  }
}
