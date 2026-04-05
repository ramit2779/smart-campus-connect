/**
 * System audit logging utility. Logs are kept in memory.
 */

/** @type {Array<{ id: string, user: string, role: string, action: string, metadata?: object, timestamp: Date }>} */
let logs = [];
let nextId = 1;

function generateId() {
  return `audit-${Date.now()}-${nextId++}`;
}

/**
 * Log an audit action.
 * @param {string} user - User identifier (e.g. name or email)
 * @param {string} role - User role (e.g. 'admin', 'student', 'staff')
 * @param {string} action - Action performed (e.g. 'login', 'query_update', 'parking_toggle')
 * @param {object} [metadata] - Optional extra data
 */
export function logAction(user, role, action, metadata) {
  const entry = {
    id: generateId(),
    user: String(user ?? ""),
    role: String(role ?? ""),
    action: String(action ?? ""),
    metadata: metadata != null && typeof metadata === "object" ? metadata : undefined,
    timestamp: new Date(),
  };
  logs.push(entry);
  return entry.id;
}

/**
 * @returns {Array<{ id: string, user: string, role: string, action: string, metadata?: object, timestamp: Date }>} Copy of current logs
 */
export function getLogs() {
  return [...logs];
}

/**
 * Clear all audit logs. Admin only — call with callerRole === 'admin' or no-op.
 * @param {string} [callerRole] - Caller's role; logs are cleared only when 'admin'
 */
export function clearLogs(callerRole) {
  if (String(callerRole ?? "").toLowerCase() !== "admin") {
    return false;
  }
  logs = [];
  return true;
}
