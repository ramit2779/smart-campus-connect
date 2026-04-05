/**
 * System alert engine. Generates alerts from queries, parking, students, and audit logs.
 */

const QUERIES_PER_USER_24H_THRESHOLD = 3;
const PARKING_AVAILABILITY_WARNING_PCT = 20;
const STUDENT_ATTENDANCE_ALERT_PCT = 70;
const TWENTY_FOUR_HOURS_MS = 24 * 60 * 60 * 1000;

/**
 * @param {Array<{ status: string }>} parkingSlots
 * @returns {{ availabilityPct: number, total: number, free: number }}
 */
function getParkingAvailability(parkingSlots) {
  if (!Array.isArray(parkingSlots) || parkingSlots.length === 0) {
    return { availabilityPct: 0, total: 0, free: 0 };
  }
  const free = parkingSlots.filter((s) => String(s?.status).toLowerCase() === "free").length;
  const total = parkingSlots.length;
  const availabilityPct = total ? Math.round((free / total) * 100) : 0;
  return { availabilityPct, total, free };
}

/**
 * Count query_submit per user in last 24h from audit logs.
 * @param {Array<{ user: string, action: string, timestamp: Date }>} auditLogs
 * @returns {Map<string, number>} user -> count
 */
function countQuerySubmitsByUserLast24h(auditLogs) {
  const now = Date.now();
  const cutoff = now - TWENTY_FOUR_HOURS_MS;
  const byUser = new Map();
  for (const log of auditLogs || []) {
    if (log.action !== "query_submit") continue;
    const ts = log.timestamp instanceof Date ? log.timestamp.getTime() : new Date(log.timestamp).getTime();
    if (ts < cutoff) continue;
    const u = String(log.user || "").trim() || "unknown";
    byUser.set(u, (byUser.get(u) || 0) + 1);
  }
  return byUser;
}

/**
 * Generate system alerts from current data.
 * @param {Array} queries - List of queries (for future use)
 * @param {Array<{ status: string }>} parkingSlots
 * @param {Array<{ attendance?: number }>} students
 * @param {Array<{ user: string, action: string, timestamp: Date }>} auditLogs - From getLogs()
 * @returns {Array<{ type: 'flag'|'warning'|'alert', message: string }>}
 */
export function generateSystemAlerts(queries, parkingSlots, students, auditLogs) {
  const alerts = [];

  const byUser = countQuerySubmitsByUserLast24h(auditLogs || []);
  for (const [user, count] of byUser) {
    if (count > QUERIES_PER_USER_24H_THRESHOLD) {
      alerts.push({
        type: "flag",
        message: `User "${user}" raised more than ${QUERIES_PER_USER_24H_THRESHOLD} queries in the last 24 hours (${count}).`,
      });
    }
  }

  const { availabilityPct } = getParkingAvailability(parkingSlots || []);
  if (availabilityPct < PARKING_AVAILABILITY_WARNING_PCT && (parkingSlots?.length ?? 0) > 0) {
    alerts.push({
      type: "warning",
      message: `Parking availability is below ${PARKING_AVAILABILITY_WARNING_PCT}% (current: ${availabilityPct}%).`,
    });
  }

  const studentsBelow = (students || []).filter((s) => (s.attendance ?? 100) < STUDENT_ATTENDANCE_ALERT_PCT);
  if (studentsBelow.length > 0) {
    alerts.push({
      type: "alert",
      message: `${studentsBelow.length} student(s) have attendance below ${STUDENT_ATTENDANCE_ALERT_PCT}%.`,
    });
  }

  return alerts;
}
