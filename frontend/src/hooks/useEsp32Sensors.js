/**
 * useEsp32Sensors
 * Polls GET /api/iot/parking every 3 seconds.
 * Returns live slot readings pushed by ESP32 devices.
 *
 * Response shape from backend:
 *   { success, count, slots: [{ zoneId, slotId, occupied, distanceCm, irTriggered, receivedAt }] }
 */

import { useState, useEffect } from 'react';
import { getBackendApiUrl } from '../config/env';

const POLL_MS = 3000;

export function useEsp32Sensors() {
  const [slots, setSlots]             = useState([]);
  const [loading, setLoading]         = useState(true);
  const [error, setError]             = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);

  useEffect(() => {
    let alive = true; // prevents state updates after unmount

    async function fetchSlots() {
      try {
        const res = await fetch(getBackendApiUrl('/iot/parking'));
        if (!res.ok) throw new Error(`Server returned ${res.status}`);
        const json = await res.json();
        if (!alive) return;
        setSlots(Array.isArray(json.slots) ? json.slots : []);
        setError(null);
        setLastUpdated(new Date());
      } catch (err) {
        if (!alive) return;
        setError(err.message ?? 'Network error');
      } finally {
        if (alive) setLoading(false);
      }
    }

    // Immediate first fetch, then poll every POLL_MS
    fetchSlots();
    const id = setInterval(fetchSlots, POLL_MS);

    return () => {
      alive = false;
      clearInterval(id);
    };
  }, []); // runs once on mount, cleans up on unmount

  return { slots, loading, error, lastUpdated };
}
