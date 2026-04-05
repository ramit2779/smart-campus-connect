/**
 * Prediction logic for ML service (occupancy / congestion).
 * Model/state loads once at startup via init(); safe for low-memory deployment.
 */

let initialized = false;

/** Call once at server startup. Load any heavy model here to avoid repeated loads. */
export function init() {
  if (initialized) return;
  // Placeholder for future model load (e.g. loadModel()); keep in-memory footprint minimal.
  initialized = true;
}

export function isReady() {
  return initialized;
}

/** For health/readiness: lightweight status. */
export function getStatus() {
  return { ready: initialized };
}

export function predictOccupancy(zone) {
  const history = zone?.historicalOccupancy ?? [];
  if (history.length < 5) {
    return { predictedOccupancyRatio: null, predictedAvailableSlots: null };
  }
  const recent = history.slice(-10);
  const ratios = recent.map((s) => s.occupancyRatio ?? 0);
  const last = ratios[ratios.length - 1];
  const trend = ratios.length >= 3 ? last - ratios[ratios.length - 3] : 0;
  let projected = last + trend * 0.5;
  projected = Math.max(0, Math.min(1, projected));
  const totalSlots = Number(zone?.totalSlots) || 0;
  return {
    predictedOccupancyRatio: projected,
    predictedAvailableSlots: Math.max(0, Math.round((1 - projected) * totalSlots)),
  };
}
