/** Deterministic capped exponential backoff for transient market feed disconnects. */
export function marketReconnectDelayMs(attempt: number): number {
  const safeAttempt = Number.isFinite(attempt) ? Math.max(0, Math.floor(attempt)) : 0;
  return Math.min(30_000, 1_000 * (2 ** Math.min(safeAttempt, 5)));
}
