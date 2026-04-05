import { Router } from 'express';
import students from '../data/students.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { allowRoles } from '../middleware/roleMiddleware.js';

const router = Router();
router.use(authMiddleware);
router.use(allowRoles('admin'));

router.get('/', (req, res) => {
  res.json({ success: true, data: students });
});

router.get('/:regNo', (req, res) => {
  const student = students.find((s) => s.regNo === req.params.regNo);
  if (!student) return res.status(404).json({ success: false, error: 'Student not found' });
  res.json({ success: true, data: student });
});

router.delete('/:regNo', (req, res) => {
  const index = students.findIndex((s) => s.regNo === req.params.regNo);
  if (index === -1) return res.status(404).json({ success: false, error: 'Student not found' });
  const [removed] = students.splice(index, 1);
  res.json({ success: true, data: removed });
});

export default router;
