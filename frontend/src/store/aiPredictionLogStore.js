/**
 * In-memory AI prediction / alert logs for admin view.
 * Push from system monitor, parking updates, etc.
 */

const MAX_LOGS = 100;

/** @type {Array<{ id: number, timestamp: string, type: string, message: string }>} */
let logs = [];
let nextId = 1;

export function getPredictionLogs() {
  return [...logs];
}

export function addPredictionLog(type, message) {
  const id = nextId++;
  logs.unshift({
    id,
    timestamp: new Date().toISOString(),
    type,
    message,
  });
  if (logs.length > MAX_LOGS) logs = logs.slice(0, MAX_LOGS);
}

export function clearPredictionLogs() {
  logs = [];
}
