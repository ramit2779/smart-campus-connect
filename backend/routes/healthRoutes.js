import { Router } from 'express';
import { NODE_ENV } from '../config/config.js';

const router = Router();

router.get('/', (req, res) => {
  res.json({
    success: true,
    status: 'OK',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    environment: NODE_ENV || 'development',
  });
});

export default router;
