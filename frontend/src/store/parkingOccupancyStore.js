/**
 * Lightweight occupancy history for predictive availability.
 * Push occupancy % whenever slots change; predict next-hour availability via SMA of last 5.
 */

/** @type {number[]} occupancy % (0–100) per snapshot when a slot changed */
let occupancyHistory = [];

const SMA_WINDOW = 5;

/**
 * Push a new occupancy snapshot (call when slot status changes).
 * @param {number} occupancyPercent - 0–100
 */
export function pushOccupancy(occupancyPercent) {
  const p = Math.max(0, Math.min(100, Number(occupancyPercent)));
  if (!Number.isFinite(p)) return;
  occupancyHistory.push(p);
  if (occupancyHistory.length > 50) occupancyHistory = occupancyHistory.slice(-50);
}

/**
 * @returns {number[]} current history (read-only view)
 */
export function getOccupancyHistory() {
  return [...occupancyHistory];
}

/**
 * Predicted next-hour availability = 100 - SMA(last 5 occupancy).
 * Uses last 5 entries, or all if fewer than 5.
 * @returns {number | null} availability % (0–100) or null if no history
 */
export function predictNextAvailability() {
  if (occupancyHistory.length === 0) return null;
  const last = occupancyHistory.slice(-SMA_WINDOW);
  const avg = last.reduce((s, n) => s + n, 0) / last.length;
  const predictedOccupancy = avg;
  const availability = Math.round(100 - predictedOccupancy);
  return Math.max(0, Math.min(100, availability));
}
