/**
 * IoT Routes — receives sensor data from ESP32 devices
 * POST /api/iot/parking  — parking slot occupancy update
 * GET  /api/iot/parking  — get all current slot states
 */

import { Router } from 'express';

const router = Router();

// In-memory sensor store (replace with Supabase/DB later)
const sensorData = new Map(); // key: `${zoneId}-${slotId}` → { ...data }

const IOT_API_KEY = process.env.IOT_API_KEY || 'dev-iot-key';

/** Middleware: validate ESP32 shared API key */
function verifyIotKey(req, res, next) {
  const key = req.headers['x-api-key'];
  if (!key || key !== IOT_API_KEY) {
    return res.status(401).json({ success: false, error: 'Invalid IoT API key' });
  }
  next();
}

/**
 * POST /api/iot/parking
 * Body: { zoneId, slotId, occupied, distanceCm, irTriggered, timestamp }
 */
router.post('/parking', verifyIotKey, (req, res) => {
  const { zoneId, slotId, occupied, distanceCm, irTriggered, timestamp } = req.body;

  if (!zoneId || slotId === undefined || occupied === undefined) {
    return res.status(400).json({ success: false, error: 'Missing required fields: zoneId, slotId, occupied' });
  }

  const key = `${zoneId}-${slotId}`;
  const record = {
    zoneId,
    slotId,
    occupied: Boolean(occupied),
    distanceCm: distanceCm ?? null,
    irTriggered: Boolean(irTriggered),
    receivedAt: new Date().toISOString(),
    deviceTimestamp: timestamp ?? null,
  };

  sensorData.set(key, record);

  console.log(`[IoT] ${key} → ${occupied ? 'OCCUPIED' : 'FREE'} | ${distanceCm}cm`);

  res.status(200).json({ success: true, key, record });
});

/**
 * GET /api/iot/parking
 * Returns all current slot sensor readings
 */
router.get('/parking', (req, res) => {
  const slots = Array.from(sensorData.values());
  res.json({ success: true, count: slots.length, slots });
});

/**
 * GET /api/iot/parking/:zoneId
 * Returns all slots for a specific zone
 */
router.get('/parking/:zoneId', (req, res) => {
  const { zoneId } = req.params;
  const slots = Array.from(sensorData.values()).filter(s => s.zoneId === zoneId);
  res.json({ success: true, zoneId, count: slots.length, slots });
});

export default router;
