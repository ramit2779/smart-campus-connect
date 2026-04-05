import { Router } from "express";
import { simulateOccupancy } from "../services/parkingEngine.js";

const router = Router();

router.get("/live", (req, res) => {
  res.json(simulateOccupancy());
});

/** Haversine distance in metres between two lat/lng points */
function haversine(lat1, lng1, lat2, lng2) {
  const R = 6371000;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/**
 * GET /api/parking/nearest?lat=12.82&lng=80.04
 * Returns the nearest parking zone that has at least one free slot.
 */
router.get("/nearest", (req, res) => {
  const lat = parseFloat(req.query.lat);
  const lng = parseFloat(req.query.lng);

  if (isNaN(lat) || isNaN(lng)) {
    return res.status(400).json({ message: "lat and lng query params are required and must be numbers." });
  }

  const zones = simulateOccupancy();
  const available = zones.filter((z) => z.available > 0);

  if (available.length === 0) {
    return res.status(404).json({ message: "No available parking zones found." });
  }

  const nearest = available.reduce((best, zone) => {
    const dist = haversine(lat, lng, zone.lat, zone.lng);
    return dist < best.distance ? { zone, distance: dist } : best;
  }, { zone: null, distance: Infinity });

  res.json({
    ...nearest.zone,
    distanceMetres: Math.round(nearest.distance),
  });
});

export default router;
