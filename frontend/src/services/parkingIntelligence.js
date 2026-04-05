/**
 * Parking intelligence module.
 * Computes congestion level and best area from slot data. Does not modify the parking service.
 */

/**
 * Availability = (free slots / total slots) as a fraction 0–1.
 * @param {Array<{ status: string }>} slots
 * @returns {{ availabilityPercent: number, status: 'High Congestion' | 'Moderate' | 'Low' }}
 */
export function getCongestionLevel(slots) {
  if (!Array.isArray(slots) || slots.length === 0) {
    return { availabilityPercent: 0, status: 'High Congestion' };
  }
  const free = slots.filter((s) => s.status === 'free').length;
  const total = slots.length;
  const availabilityPercent = total ? (free / total) * 100 : 0;

  let status;
  if (availabilityPercent < 20) status = 'High Congestion';
  else if (availabilityPercent <= 50) status = 'Moderate';
  else status = 'Low';

  return { availabilityPercent, status };
}

/**
 * Returns the parking area with highest availability (free/total).
 * @param {Array<{ area: string, status: string }>} slots
 * @returns {{ areaName: string, availabilityPercent: number } | null}
 */
export function getBestParkingArea(slots) {
  if (!Array.isArray(slots) || slots.length === 0) return null;

  const byArea = {};
  for (const slot of slots) {
    const area = slot.area || 'Unknown';
    if (!byArea[area]) byArea[area] = { total: 0, free: 0 };
    byArea[area].total += 1;
    if (slot.status === 'free') byArea[area].free += 1;
  }

  let bestAreaName = null;
  let bestPercent = -1;

  for (const [areaName, { total, free }] of Object.entries(byArea)) {
    const pct = total ? (free / total) * 100 : 0;
    if (pct > bestPercent) {
      bestPercent = pct;
      bestAreaName = areaName;
    }
  }

  if (bestAreaName == null) return null;
  return { areaName: bestAreaName, availabilityPercent: Math.round(bestPercent) };
}
