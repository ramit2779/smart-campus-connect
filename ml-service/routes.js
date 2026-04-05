import { Router } from 'express';
import { predictOccupancy, getStatus } from './prediction.js';

const router = Router();

/** Health check: GET /api/health. No localhost; suitable for independent deployment. */
router.get('/health', (req, res) => {
  const status = getStatus();
  res.json({
    success: true,
    service: 'ml-service',
    ready: status.ready,
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

router.post('/predict/occupancy', (req, res) => {
  try {
    const zone = req.body;
    const result = predictOccupancy(zone);
    res.json({ success: true, data: result });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

export default router;
