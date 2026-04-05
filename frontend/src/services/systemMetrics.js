/**
 * System metrics engine.
 * Centralized calculation of KPIs from service layer data.
 */

import { getQueries, getParkingStatus, getAnnouncements } from './api';

/**
 * Fetches raw data from api and computes system metrics.
 * @param {number} [activityCount=0] - Current activity count (from ActivityContext); not stored in api.
 * @returns {Promise<{ totalQueries: number, resolvedQueries: number, openQueries: number, parkingUtilizationPercent: number, parkingTotal: number, parkingFree: number, announcementCount: number, activityCount: number }>}
 */
export async function getSystemMetrics(activityCount = 0) {
  const [queries, parkingSlots, announcements] = await Promise.all([
    getQueries(),
    getParkingStatus(),
    getAnnouncements(),
  ]);

  const totalQueries = queries.length;
  const resolvedQueries = queries.filter((q) => q.status === 'Resolved').length;
  const openQueries = queries.filter((q) => q.status === 'Open').length;

  const parkingTotal = parkingSlots.length;
  const parkingOccupied = parkingSlots.filter((s) => s.status === 'occupied').length;
  const parkingUtilizationPercent = parkingTotal
    ? Math.round((parkingOccupied / parkingTotal) * 100)
    : 0;
  const parkingFree = parkingTotal - parkingOccupied;

  const announcementCount = announcements.length;

  const parkingUtilizationPercentage = parkingUtilizationPercent;

  return {
    totalQueries,
    resolvedQueries,
    openQueries,
    announcementCount,
    parkingUtilizationPercentage,
    parkingUtilizationPercent,
    parkingTotal,
    parkingFree,
    activityCount: Number(activityCount) || 0,
  };
}
