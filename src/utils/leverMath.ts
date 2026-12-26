export const LEVER_MAX_TRAVEL_PX = 82;
export const LEVER_TRIGGER_THRESHOLD = 0.72;
export const LEVER_AUTO_TRIGGER_THRESHOLD = 0.96;
export const LEVER_NOTCH_COUNT = 5;

/**
 * Maps vertical pointer drag distance (in px) to normalized lever progress [0, 1.08],
 * applying soft rubber-band resistance beyond full travel.
 */
export function computeLeverProgress(
  deltaY: number,
  maxTravel: number = LEVER_MAX_TRAVEL_PX,
): number {
  if (deltaY <= 0) return 0;
  const raw = deltaY / maxTravel;
  if (raw <= 1) return raw;
  // Soft rubber-band resistance past the bottom latch
  return Math.min(1.08, 1 + (raw - 1) * 0.14);
}

/**
 * Counts how many side notch ticks should illuminate for a given lever progress.
 */
export function getLeverLitNotchCount(
  progress: number,
  notchCount: number = LEVER_NOTCH_COUNT,
): number {
  const clamped = Math.max(0, Math.min(1, progress));
  if (clamped < 0.08) return 0;
  return Math.min(notchCount, Math.ceil(clamped * notchCount));
}
