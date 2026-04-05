/**
 * Anomaly detection for campus system alerts.
 * Rules: parking occupancy > 85%; high-priority queries > 5 in last hour.
 */

const PARKING_OCCUPANCY_THRESHOLD = 85;
const HIGH_PRIORITY_QUERIES_THRESHOLD = 5;
const LAST_HOUR_MS = 60 * 60 * 1000;

/**
 * Check if parking occupancy (occupied/total) exceeds threshold.
 * @param {Array<{ status: string }>} parkingSlots
 * @returns {boolean}
 */
export function isParkingOverload(parkingSlots) {
  if (!Array.isArray(parkingSlots) || parkingSlots.length === 0) return false;
  const occupied = parkingSlots.filter((s) => String(s?.status).toLowerCase() === 'occupied').length;
  const occupancyPercent = (occupied / parkingSlots.length) * 100;
  return occupancyPercent > PARKING_OCCUPANCY_THRESHOLD;
}

/**
 * Count high-priority queries created in the last hour.
 * @param {Array<{ priority?: string, createdAt?: string }>} queries
 * @returns {number}
 */
export function countHighPriorityQueriesLastHour(queries) {
  if (!Array.isArray(queries)) return 0;
  const now = Date.now();
  const oneHourAgo = now - LAST_HOUR_MS;
  return queries.filter((q) => {
    const priority = (q.priority || '').toLowerCase();
    const isHigh = priority === 'high';
    const created = q.createdAt ? new Date(q.createdAt).getTime() : 0;
    return isHigh && created >= oneHourAgo;
  }).length;
}

/**
 * Run anomaly rules. Returns true if any rule triggers (alert should show).
 * @param {Array<{ status: string }>} parkingSlots
 * @param {Array<{ priority?: string, createdAt?: string }>} queries
 * @returns {boolean}
 */
export function detectAnomaly(parkingSlots, queries) {
  if (isParkingOverload(parkingSlots)) return true;
  if (countHighPriorityQueriesLastHour(queries) > HIGH_PRIORITY_QUERIES_THRESHOLD) return true;
  return false;
}
