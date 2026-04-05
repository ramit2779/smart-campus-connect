/**
 * useLiveParkingZones
 * Fetches real-time parking zone data from the backend every 5 seconds.
 * Uses VITE_BACKEND_URL from env — no hardcoded URLs.
 *
 * Returns: { zones, loading, error, lastUpdated }
 *   zones: Array of { id, name, capacity, occupied, available, percentage, congestionScore }
 */

import { useState, useEffect, useRef } from 'react';
import { getBackendApiUrl } from '../config/env';

const POLL_INTERVAL_MS = 5000;

export function useLiveParkingZones() {
  const [zones, setZones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const intervalRef = useRef(null);

  async function fetchZones(isInitial = false) {
    if (isInitial) setLoading(true);
    try {
      const url = getBackendApiUrl('/parking/live');
      const res = await fetch(url);
      if (!res.ok) throw new Error(`Server responded ${res.status}`);
      const data = await res.json();
      setZones(Array.isArray(data) ? data : []);
      setError(null);
      setLastUpdated(new Date());
    } catch (err) {
      setError(err.message || 'Failed to fetch parking data');
    } finally {
      if (isInitial) setLoading(false);
    }
  }

  useEffect(() => {
    fetchZones(true);
    intervalRef.current = setInterval(() => fetchZones(false), POLL_INTERVAL_MS);
    return () => clearInterval(intervalRef.current);
  }, []);

  return { zones, loading, error, lastUpdated };
}
